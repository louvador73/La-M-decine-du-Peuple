// Dépose une image de post Instagram dans qcm-images/social/ (bucket public), pour la programmer sur Metricool.
// Protégé par un jeton dont seule l'empreinte SHA-256 est ici ; le jeton lui-même n'est jamais versionné.
import { createClient } from "jsr:@supabase/supabase-js@2";

const TOKEN_SHA256 = "e33bddd1f00db2ba30bbbdbbaf4791d99c9e29bbe2644eef231615cdaffa0f54";

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Méthode non autorisée", { status: 405 });
  if ((await sha256(req.headers.get("x-upload-token") ?? "")) !== TOKEN_SHA256) {
    return new Response("Interdit", { status: 403 });
  }
  const { path, base64, contentType } = await req.json();
  if (typeof path !== "string" || !/^[a-z0-9_-]+\.(jpg|jpeg|png|mp4)$/.test(path)) {
    return new Response("Nom de fichier invalide", { status: 400 });
  }
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.storage.from("qcm-images").upload(`social/${path}`, bytes, {
    contentType: contentType ?? "image/jpeg",
    upsert: true,
  });
  if (error) return new Response(error.message, { status: 500 });
  const url = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/qcm-images/social/${path}`;
  return new Response(JSON.stringify({ url }), { headers: { "Content-Type": "application/json" } });
});
