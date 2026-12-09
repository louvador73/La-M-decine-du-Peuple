// Fonction Supabase « signup » : inscription libre par lien d'invitation (/rejoindre/<code>).
// Ouverte aux visiteurs non connectés ; c'est le lien (actif, non expiré, places restantes) qui autorise
// la création du compte. Elle utilise la clé service_role, jamais exposée au navigateur.
// Déploiement : supabase functions deploy signup
import { createClient } from "npm:@supabase/supabase-js@2.75.0";

const LOGIN_DOMAIN = Deno.env.get("LOGIN_DOMAIN") ?? "ancrage.local";
const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INVALID_LINK = "Ce lien d'invitation n'est plus valide. Demande un nouveau lien.";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  // Motif des refus dans les journaux de la fonction (jamais de donnée personnelle), pour aider au dépannage.
  if (status >= 400) console.log("signup refusé :", status, (body as { error?: string }).error);
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Requête invalide" }, 400);
  }
  const code = text(body.code, 40).toLowerCase();

  const { data: link } = await admin.from("invite_links")
    .select("code, label, promo_id, max_uses, uses, expires_at, active").eq("code", code).maybeSingle();
  const valid = link && link.active
    && (!link.expires_at || Date.parse(link.expires_at) > Date.now())
    && (link.max_uses === null || link.uses < link.max_uses);
  if (!valid) return json({ error: INVALID_LINK }, 404);

  // Promos ouvertes aux inscriptions : l'étudiant choisit son année (D1, P2…) ; le lien ne fait que la présélectionner.
  const { data: openPromos } = await admin.from("promos").select("id, name, level, filiere").eq("open", true).order("name");
  // Lien rattaché à une promo fermée (ex. K3 de kiné, 06/12) : il range d'office dans cette promo, sans choix d'année.
  const forced = !!link.promo_id && !(openPromos ?? []).some((p) => p.id === link.promo_id);
  const promos = forced ? [] : openPromos ?? [];

  if (body.action === "check") {
    // Filière du lien (09/12) : la page d'inscription prend d'emblée ses couleurs et son nom (ex. « Les Kinés du Peuple »).
    let filiere: string | null = null;
    if (link.promo_id) {
      const { data: lp } = await admin.from("promos").select("filiere").eq("id", link.promo_id).maybeSingle();
      filiere = lp?.filiere ?? null;
    }
    return json({ label: link.label, promo_id: link.promo_id, promos, filiere });
  }
  if (body.action !== "signup") return json({ error: "Action inconnue" }, 400);

  // Plus de piège à robots (champ caché « website ») : le remplissage automatique des téléphones le remplissait
  // et bloquait de vrais étudiants (« Inscription refusée »). Le lien d'invitation reste la protection.

  const username = text(body.username, 32).toLowerCase();
  const firstName = text(body.first_name, 60);
  const lastName = text(body.last_name, 60);
  const email = text(body.email, 200).toLowerCase();
  const password = String(body.password ?? "");
  const promoId = promos.some((p) => p.id === body.promo_id) ? String(body.promo_id) : link.promo_id;
  if (promos.length && !promoId) return json({ error: "Choisis ton année d'études" }, 400);

  if (!USERNAME_RE.test(username)) {
    return json({ error: "Pseudo invalide : 3 à 32 caractères, lettres sans accent, chiffres, . _ -" }, 400);
  }
  if (!firstName || !lastName) return json({ error: "Prénom et nom obligatoires" }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: "Adresse e-mail invalide" }, 400);
  if (password.length < 8) return json({ error: "Mot de passe trop court (8 caractères minimum)" }, 400);
  if (body.consent !== true) return json({ error: "Merci d'accepter l'utilisation de tes données" }, 400);

  const { count: nameTaken } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("username", username);
  if (nameTaken) return json({ error: "Ce pseudo est déjà pris" }, 400);
  const { count: emailTaken } = await admin.from("profiles").select("id", { count: "exact", head: true }).ilike("contact_email", email.replace(/[\\%_]/g, "\\$&"));
  if (emailTaken) return json({ error: "Un compte existe déjà avec cette adresse e-mail" }, 400);

  // Place réservée de façon atomique, rendue si la création échoue.
  const { data: used } = await admin.rpc("use_invite", { p_code: code });
  if (!used) return json({ error: INVALID_LINK }, 404);

  const { data: created, error } = await admin.auth.admin.createUser({
    email: `${username}@${LOGIN_DOMAIN}`,
    password,
    email_confirm: true,
    user_metadata: { username },
  });
  if (error || !created.user) {
    await admin.rpc("release_invite", { p_code: code });
    const exists = /already|registered|exists/i.test(error?.message ?? "");
    return json({ error: exists ? "Ce pseudo est déjà pris" : error?.message ?? "Création impossible" }, 400);
  }

  const { error: profileError } = await admin.from("profiles").update({
    first_name: firstName,
    last_name: lastName,
    contact_email: email,
    promo_id: promoId,
    invite_code: code,
    must_change_password: false,
  }).eq("id", created.user.id);
  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    await admin.rpc("release_invite", { p_code: code });
    const dup = /contact_email/i.test(profileError.message);
    return json({ error: dup ? "Un compte existe déjà avec cette adresse e-mail" : profileError.message }, 400);
  }

  return json({ username });
});
