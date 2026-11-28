// Dépose un fichier dans le stockage du site, pour les tâches faites depuis une session Claude sans clé :
// - image de post Instagram dans qcm-images/social/ (bucket public), pour la programmer sur Metricool ;
// - fiche de cours PDF dans le bucket privé « fiches » (target: "fiches", chemin <dossier>/<fichier>.pdf) ;
// - image de cours de l'atlas de radiologie dans qcm-images/radio/ (target: "radio") ;
// - gros fichier (vidéo de Reel, PDF lourd) : { signed: true } renvoie un lien d'envoi signé, le fichier est ensuite
//   envoyé directement au stockage (PUT), sans passer par la fonction et sa limite de mémoire.
// Protégé par un jeton dont seule l'empreinte SHA-256 est ici ; le jeton lui-même n'est jamais versionné.
import { createClient } from "jsr:@supabase/supabase-js@2";

const TOKEN_SHA256 = "245c7ed4ec7c7bfa213f9438e9e7cd9f5a5342fa8cf1f04a5e0e1ecfa4746e8b";

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Méthode non autorisée", { status: 405 });
  if ((await sha256(req.headers.get("x-upload-token") ?? "")) !== TOKEN_SHA256) {
    return new Response("Interdit", { status: 403 });
  }
  const { path, base64, contentType, target, signed } = await req.json();
  const fiche = target === "fiches";
  const folder = target === "radio" ? "radio" : "social";
  const valid = fiche ? /^[a-z0-9_-]+\/[a-z0-9_-]+\.pdf$/ : /^[a-z0-9_-]+\.(jpg|jpeg|png|mp4)$/;
  if (typeof path !== "string" || !valid.test(path)) {
    return new Response("Nom de fichier invalide", { status: 400 });
  }
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const bucket = fiche ? "fiches" : "qcm-images";
  const key = fiche ? path : `${folder}/${path}`;
  if (signed) {
    const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(key, { upsert: true });
    if (error) return new Response(error.message, { status: 500 });
    const url = fiche ? null : `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/qcm-images/${key}`;
    return new Response(JSON.stringify({ uploadUrl: data.signedUrl, path: key, url }), { headers: { "Content-Type": "application/json" } });
  }
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const { error } = await admin.storage.from(bucket).upload(key, bytes, {
    contentType: fiche ? "application/pdf" : contentType ?? "image/jpeg",
    upsert: true,
  });
  if (error) return new Response(error.message, { status: 500 });
  const body = fiche ? { path: key, size: bytes.length } : { url: `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/qcm-images/${key}` };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
});
