// Adhésion depuis le site (28/11) : la fonction stripe-checkout crée une page de paiement Stripe au montant choisi
// avec la jauge (5 à 15 €), rattachée au compte connecté. Paiement pas encore configuré (503) : lien de paiement Stripe.
import { supabase } from "../lib/supabase";
import { DONATE_URL } from "../lib/support";

export async function startCheckout(amount: number): Promise<string> {
  const { data, error } = await supabase.functions.invoke("stripe-checkout", { body: { amount, origin: location.origin } });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    if (ctx?.status === 503) return DONATE_URL;
    const msg = ctx ? await ctx.json().then((j) => j.error).catch(() => null) : null;
    throw new Error(msg || "Le paiement n'a pas pu s'ouvrir, réessaie dans un instant.");
  }
  return (data as { url: string }).url;
}
