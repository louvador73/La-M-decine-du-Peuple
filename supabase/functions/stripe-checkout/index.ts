// Fonction Supabase « stripe-checkout » (28/11) : le joueur connecté choisit son montant (5 à 15 €) avec la jauge du
// site ; la fonction crée une page de paiement Stripe Checkout à ce montant, rattachée à son compte
// (client_reference_id = id du joueur : plus besoin de saisir son pseudo). Après le paiement, stripe-webhook
// enregistre l'adhésion. Clé restreinte Stripe (Checkout Sessions : écriture) dans le secret STRIPE_SECRET_KEY,
// jamais dans Git. Sans clé : 503, le site ouvre alors le lien de paiement Stripe (pseudo à saisir).
import { createClient } from "npm:@supabase/supabase-js@2.75.0";

const MIN_EUR = 5;
const MAX_EUR = 15;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => {
  if (status >= 400) console.log("stripe-checkout :", status, (body as { error?: string }).error);
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST seulement" }, 405);
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return json({ error: "Paiement pas encore configuré" }, 503);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await db.auth.getUser(jwt);
  if (!auth?.user) return json({ error: "Connecte-toi pour adhérer" }, 401);
  const { data: profile } = await db.from("profiles").select("username").eq("id", auth.user.id).maybeSingle();

  const body = await req.json().catch(() => ({}));
  const euros = Math.round(Number(body.amount));
  if (!Number.isFinite(euros) || euros < MIN_EUR || euros > MAX_EUR) return json({ error: "Montant entre 5 et 15 €" }, 400);
  // Retour vers le site d'où vient la demande (Vercel), sinon l'adresse publique connue.
  const origin = /^https:\/\/[a-z0-9.-]+$/i.test(String(body.origin ?? "")) ? String(body.origin) : "https://la-m-decine-du-peuple-kjcr.vercel.app";

  const form = new URLSearchParams({
    mode: "payment",
    client_reference_id: auth.user.id,
    "metadata[user_id]": auth.user.id,
    "metadata[pseudo]": profile?.username ?? "",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(euros * 100),
    "line_items[0][price_data][product_data][name]": "Adhésion La Médecine du Peuple",
    "line_items[0][price_data][product_data][description]": `Accès à tout le site jusqu'à la fin des partiels de février · ${profile?.username ?? ""}`,
    success_url: `${origin}/soutenir?paiement=ok`,
    cancel_url: `${origin}/soutenir?paiement=annule`,
  });
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.url) return json({ error: out?.error?.message ?? "Stripe n'a pas répondu" }, 502);
  return json({ url: out.url });
});
