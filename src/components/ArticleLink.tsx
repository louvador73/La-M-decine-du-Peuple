import { useEffect, useState } from "react";
import { privateFileUrl } from "../api/sheets";

// Bouton « Lire l'article » d'un dossier de TD : lien signé (1 h) préparé à l'affichage,
// pour que l'ouverture dans un nouvel onglet ne soit pas bloquée par le navigateur.
export function ArticleLink({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    privateFileUrl(path).then((u) => alive && setUrl(u)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [path]);
  if (failed) return <p className="muted small">Article indisponible pour le moment.</p>;
  return (
    <a className={"btn article-link" + (url ? "" : " disabled")} href={url ?? undefined} target="_blank" rel="noreferrer"
      aria-disabled={!url}>
      📄 Lire l'article (PDF)
    </a>
  );
}
