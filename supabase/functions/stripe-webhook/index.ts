// Fonction Supabase « stripe-webhook » (28/11) : Stripe l'appelle après chaque paiement de l'adhésion
// (événement checkout.session.completed du lien de paiement). Elle vérifie la signature Stripe
// (secret STRIPE_WEBHOOK_SECRET, à enregistrer dans les secrets des fonctions, jamais dans Git),
// lit le champ personnalisé « pseudo », note le paiement (table payments) et enregistre l'adhésion
// jusqu'au 1er mars 2027 (fin des partiels de février). Déployée sans JWT : c'est la signature qui protège.
import { createClient } from "npm:@supabase/supabase-js@2.75.0";

const UNTIL = "2027-03-01T00:00:00+01:00";
const TOLERANCE_S = 300;

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function verify(payload: string, header: string, secret: string): Promise<boolean> {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]).filter((p) => p.length === 2));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > TOLERANCE_S) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${payload}`)));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  return sigs.some((s) => s.length === expected.length && s === expected);
}

const reply = (status: number, msg: string) => {
  if (status >= 400) console.log("stripe-webhook :", status, msg);
  return new Response(msg, { status });
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply(405, "POST seulement");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return reply(500, "STRIPE_WEBHOOK_SECRET manquant");
  const payload = await req.text();
  if (!(await verify(payload, req.headers.get("stripe-signature") ?? "", secret))) return reply(400, "signature invalide");

  const event = JSON.parse(payload);
  if (event.type !== "checkout.session.completed") return reply(200, "ignoré");
  const s = event.data?.object ?? {};
  if (s.payment_status && s.payment_status !== "paid") return reply(200, "pas encore payé");

  // Champ personnalisé du lien de paiement : celui dont la clé ou le libellé parle de pseudo.
  const fields: { key?: string; label?: { custom?: string }; text?: { value?: string } }[] = s.custom_fields ?? [];
  const field = fields.find((f) => /pseudo/i.test(`${f.key} ${f.label?.custom ?? ""}`)) ?? fields.find((f) => f.text?.value);
  const pseudo = (field?.text?.value ?? "").trim().replace(/^@/, "").toLowerCase().slice(0, 64);
  const email = String(s.customer_details?.email ?? "").slice(0, 200) || null;

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // Paiement lancé depuis le site (stripe-checkout) : le compte est dans client_reference_id ; sinon (lien de
  // paiement), on cherche le pseudo saisi.
  const ref = String(s.client_reference_id ?? "");
  const byRef = /^[0-9a-f-]{36}$/i.test(ref)
    ? (await db.from("profiles").select("id, username").eq("id", ref).maybeSingle()).data
    : null;
  const byPseudo = !byRef && pseudo
    ? (await db.from("profiles").select("id, username").ilike("username", pseudo).maybeSingle()).data
    : null;
  // Dernier recours : l'e-mail saisi chez Stripe, s'il est celui donné à l'inscription.
  const byEmail = !byRef && !byPseudo && email
    ? (await db.from("profiles").select("id, username").ilike("contact_email", email).limit(1).maybeSingle()).data
    : null;
  const profile = byRef ?? byPseudo ?? byEmail;
  const userId = profile?.id ?? null;

  const { error: e1 } = await db.from("payments").upsert({
    id: String(s.id), amount_cents: s.amount_total ?? null, currency: s.currency ?? null, pseudo: profile?.username ?? (pseudo || null), email, user_id: userId,
  });
  if (e1) return reply(500, `paiement non noté : ${e1.message}`);
  if (!userId) return reply(200, "pseudo introuvable : adhésion à rattacher à la main");

  const { error: e2 } = await db.from("memberships").upsert({ user_id: userId, until: UNTIL });
  if (e2) return reply(500, `adhésion non enregistrée : ${e2.message}`);
  return reply(200, "adhésion enregistrée");
});
