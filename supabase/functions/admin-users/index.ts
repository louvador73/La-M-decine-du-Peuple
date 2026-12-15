// Fonction Supabase « admin-users » : gestion des comptes, réservée aux admins.
// Elle utilise la clé service_role (jamais exposée au navigateur) pour créer les comptes.
// Déploiement : supabase functions deploy admin-users
import { createClient } from "npm:@supabase/supabase-js@2.75.0";

const LOGIN_DOMAIN = Deno.env.get("LOGIN_DOMAIN") ?? "ancrage.local";
const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
const ROLES = ["user", "editor", "admin"];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const caller = createClient(url, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: auth } = await caller.auth.getUser();
  if (!auth.user) return json({ error: "Non connecté" }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: me } = await admin.from("profiles").select("role").eq("id", auth.user.id).single();
  if (me?.role !== "admin") return json({ error: "Réservé aux administrateurs" }, 403);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Requête invalide" }, 400);
  }

  async function adminCount() {
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    return count ?? 0;
  }

  switch (body.action) {
    case "list": {
      const { data: profiles, error } = await admin
        .from("profiles").select("id, username, display_name, role, created_at, first_name, last_name, contact_email, invite_code, promo_id")
        .order("username");
      if (error) return json({ error: error.message }, 500);
      const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
      const lastSignIn = new Map(list?.users.map((u) => [u.id, u.last_sign_in_at]) ?? []);
      return json({
        users: profiles.map((p) => ({ ...p, last_sign_in_at: lastSignIn.get(p.id) ?? null })),
      });
    }

    case "create": {
      const username = String(body.username ?? "").trim().toLowerCase();
      const password = String(body.password ?? "");
      const role = ROLES.includes(body.role as string) ? (body.role as string) : "user";
      const displayName = String(body.display_name ?? "").trim() || null;
      if (!USERNAME_RE.test(username)) {
        return json({ error: "Identifiant invalide : 3 à 32 caractères, lettres minuscules, chiffres, . _ -" }, 400);
      }
      if (password.length < 8) return json({ error: "Mot de passe trop court (8 caractères minimum)" }, 400);

      const { data, error } = await admin.auth.admin.createUser({
        email: `${username}@${LOGIN_DOMAIN}`,
        password,
        email_confirm: true,
        user_metadata: { username, display_name: displayName },
      });
      if (error) {
        const taken = /already|registered|exists/i.test(error.message);
        return json({ error: taken ? "Cet identifiant existe déjà" : error.message }, 400);
      }
      if (role !== "user") {
        await admin.from("profiles").update({ role }).eq("id", data.user.id);
      }
      return json({ id: data.user.id });
    }

    case "update": {
      const id = String(body.id ?? "");
      if (!id) return json({ error: "Compte manquant" }, 400);

      if (typeof body.password === "string" && body.password) {
        if (body.password.length < 8) return json({ error: "Mot de passe trop court (8 caractères minimum)" }, 400);
        const { error } = await admin.auth.admin.updateUserById(id, { password: body.password });
        if (error) return json({ error: error.message }, 400);
      }

      const changes: Record<string, unknown> = {};
      // Mot de passe donné par un admin : l'utilisateur devra en choisir un à sa prochaine connexion.
      if (typeof body.password === "string" && body.password) changes.must_change_password = true;
      if (ROLES.includes(body.role as string)) {
        if (body.role !== "admin" && id === auth.user.id) {
          return json({ error: "Tu ne peux pas retirer ton propre rôle admin" }, 400);
        }
        changes.role = body.role;
      }
      if (typeof body.display_name === "string") changes.display_name = body.display_name.trim() || null;
      // Changement de promo par un admin (15/12) : la promo doit exister ; null = sans promo.
      if ("promo_id" in body) {
        const promoId = body.promo_id ? String(body.promo_id) : null;
        if (promoId) {
          const { data: promo } = await admin.from("promos").select("id").eq("id", promoId).maybeSingle();
          if (!promo) return json({ error: "Promo introuvable" }, 400);
        }
        changes.promo_id = promoId;
      }
      if (Object.keys(changes).length) {
        const { error } = await admin.from("profiles").update(changes).eq("id", id);
        if (error) return json({ error: error.message }, 400);
      }
      return json({ ok: true });
    }

    case "delete": {
      const id = String(body.id ?? "");
      if (id === auth.user.id) return json({ error: "Tu ne peux pas supprimer ton propre compte" }, 400);
      const { data: target } = await admin.from("profiles").select("role").eq("id", id).single();
      if (target?.role === "admin" && (await adminCount()) <= 1) {
        return json({ error: "Impossible de supprimer le dernier admin" }, 400);
      }
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    default:
      return json({ error: "Action inconnue" }, 400);
  }
});
