// Fonction Supabase « password-reset » : mot de passe ou pseudo oublié (11/12).
// Ouverte aux visiteurs non connectés. Trois actions :
//  - request { identifier } : e-mail ou pseudo → envoie au contact_email du compte son pseudo et un lien
//    /reinitialiser?jeton=<jeton> valable 1 h. Réponse toujours identique (on ne révèle pas si le compte existe).
//  - check { token }        : le lien est-il valable ? renvoie le pseudo.
//  - reset { token, password } : change le mot de passe, le lien ne sert qu'une fois.
// Envoi par le Gmail dédié au site (SMTP 465 : Supabase bloque les ports 25 et 587).
// Secrets des fonctions : GMAIL_USER, GMAIL_APP_PASSWORD (mot de passe d'application Google), SITE_URL.
// Déploiement : sans JWT (verify_jwt = false).
import { createClient } from "npm:@supabase/supabase-js@2.75.0";
import nodemailer from "npm:nodemailer@6.9.16";

const TTL_MS = 60 * 60 * 1000; // 1 h
const MAX_PER_HOUR = 3; // demandes par compte et par heure
const SITE_URL = (Deno.env.get("SITE_URL") ?? "https://la-m-decine-du-peuple-kjcr.vercel.app").replace(/\/+$/, "");
const GMAIL_USER = Deno.env.get("GMAIL_USER") ?? "";
const GMAIL_APP_PASSWORD = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
const SENT = "Si un compte correspond, un e-mail vient de partir. Regarde aussi dans tes spams.";
const BAD_LINK = "Ce lien n'est plus valable. Refais une demande « Mot de passe ou pseudo oublié ».";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  if (status >= 400) console.log("password-reset refusé :", status, (body as { error?: string }).error);
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function newToken() {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function sendMail(to: string, firstName: string, username: string, link: string) {
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
  });
  const hello = firstName ? `Bonjour ${firstName},` : "Bonjour,";
  await transport.sendMail({
    from: `"La Médecine du Peuple" <${GMAIL_USER}>`,
    to,
    subject: "Ton pseudo et ton nouveau mot de passe",
    text: `${hello}\n\nTon pseudo (identifiant de connexion) : ${username}\n\n`
      + `Pour choisir un nouveau mot de passe, ouvre ce lien (valable 1 heure) :\n${link}\n\n`
      + `Si tu n'as rien demandé, ignore ce message : ton mot de passe ne change pas.\n\nLa Médecine du Peuple`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2937;max-width:520px">
<p>${esc(hello)}</p>
<p>Ton pseudo (identifiant de connexion) : <strong style="font-size:17px">${esc(username)}</strong></p>
<p>Pour choisir un nouveau mot de passe, clique sur le bouton (lien valable 1 heure) :</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold">Choisir un nouveau mot de passe</a></p>
<p style="color:#6b7280;font-size:13px">Si le bouton ne marche pas, copie ce lien dans ton navigateur :<br>${esc(link)}</p>
<p style="color:#6b7280;font-size:13px">Si tu n'as rien demandé, ignore ce message : ton mot de passe ne change pas.</p>
<p>La Médecine du Peuple</p></div>`,
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Requête invalide" }, 400); }

  if (body.action === "request") {
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
      return json({ error: "L'envoi d'e-mails n'est pas encore en place. Écris-nous depuis la page « 💬 Avis » d'un ami ou sur Instagram." }, 503);
    }
    const id = text(body.identifier, 200).toLowerCase();
    if (id.length < 3) return json({ error: "Écris ton adresse e-mail ou ton pseudo" }, 400);
    const q = admin.from("profiles").select("id, username, first_name, contact_email");
    const { data: rows } = id.includes("@")
      ? await q.ilike("contact_email", id.replace(/[\\%_]/g, "\\$&")).limit(1)
      : await q.eq("username", id).limit(1);
    const p = rows?.[0];
    if (!p?.contact_email) return json({ ok: true, message: SENT });

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await admin.from("password_resets").select("id", { count: "exact", head: true })
      .eq("user_id", p.id).gte("created_at", since);
    if ((count ?? 0) >= MAX_PER_HOUR) return json({ ok: true, message: SENT });

    const token = newToken();
    const { error } = await admin.from("password_resets").insert({
      user_id: p.id, token_hash: await sha256(token), expires_at: new Date(Date.now() + TTL_MS).toISOString(),
    });
    if (error) return json({ error: "Demande impossible pour le moment, réessaie plus tard." }, 500);
    try {
      await sendMail(p.contact_email, p.first_name ?? "", p.username, `${SITE_URL}/reinitialiser?jeton=${token}`);
    } catch (e) {
      console.log("password-reset : envoi impossible :", (e as Error).message);
      return json({ error: "L'e-mail n'a pas pu partir. Réessaie dans quelques minutes." }, 502);
    }
    return json({ ok: true, message: SENT });
  }

  if (body.action === "check" || body.action === "reset") {
    const token = text(body.token, 100);
    if (!token) return json({ error: BAD_LINK }, 404);
    const { data: row } = await admin.from("password_resets").select("id, user_id, expires_at, used_at")
      .eq("token_hash", await sha256(token)).maybeSingle();
    if (!row || row.used_at || Date.parse(row.expires_at) < Date.now()) return json({ error: BAD_LINK }, 404);
    const { data: prof } = await admin.from("profiles").select("username").eq("id", row.user_id).maybeSingle();
    if (!prof) return json({ error: BAD_LINK }, 404);
    if (body.action === "check") return json({ username: prof.username });

    const password = String(body.password ?? "");
    if (password.length < 8) return json({ error: "Mot de passe trop court (8 caractères minimum)" }, 400);
    // Le lien est « consommé » d'abord (une seule utilisation, même en cas de double clic).
    const { data: used } = await admin.from("password_resets").update({ used_at: new Date().toISOString() })
      .eq("id", row.id).is("used_at", null).select("id");
    if (!used?.length) return json({ error: BAD_LINK }, 404);
    const { error } = await admin.auth.admin.updateUserById(row.user_id, { password });
    if (error) {
      await admin.from("password_resets").update({ used_at: null }).eq("id", row.id);
      return json({ error: error.message }, 400);
    }
    await admin.from("profiles").update({ must_change_password: false }).eq("id", row.user_id);
    // Les autres liens encore valables de ce compte ne servent plus.
    await admin.from("password_resets").update({ used_at: new Date().toISOString() })
      .eq("user_id", row.user_id).is("used_at", null);
    return json({ username: prof.username });
  }
  return json({ error: "Action inconnue" }, 400);
});
