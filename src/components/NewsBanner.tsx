import { useState } from "react";
import { Link } from "react-router-dom";
import type { NewsItem } from "../lib/news";

const SEEN_KEY = "nouveautes-vues"; // date de l'annonce la plus récente déjà montrée
const HIDDEN_KEY = "nouveautes-masquees"; // date de l'annonce la plus récente au moment où le joueur a masqué le bandeau
const SHOWN = 3;
const WEEK = 7 * 24 * 3600 * 1000;

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ }
}

const dateFr = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

// Bandeau « Nouveautés » de l'accueil. Les annonces parues depuis la dernière visite portent la pastille
// « Nouveau » (pour un nouvel inscrit : celles de la dernière semaine). Masqué, il revient à la prochaine annonce.
export function NewsBanner({ items }: { items: NewsItem[] }) {
  const latest = items[0]?.date ?? "";
  const [seen] = useState(() => {
    const s = read(SEEN_KEY) ?? new Date(Date.now() - WEEK).toISOString().slice(0, 10);
    if (latest) write(SEEN_KEY, latest);
    return s;
  });
  const [hidden, setHidden] = useState(() => read(HIDDEN_KEY) === latest);
  const [open, setOpen] = useState(false);
  if (!items.length || hidden) return null;
  const list = open ? items : items.slice(0, SHOWN);
  return (
    <section className="card news" aria-label="Nouveautés">
      <div className="news-head">
        <h2>✨ Nouveautés</h2>
        <button type="button" className="link" onClick={() => { write(HIDDEN_KEY, latest); setHidden(true); }}>Masquer</button>
      </div>
      <ul className="news-list">
        {list.map((n) => {
          const body = (
            <>
              <span className="news-icon" aria-hidden="true">{n.icon}</span>
              <span className="news-body">
                <strong>{n.title}</strong>
                {n.date > seen && <span className="news-new">Nouveau</span>}
                <span className="news-text">{n.text}</span>
              </span>
              <span className="news-date">{dateFr(n.date)}</span>
            </>
          );
          return <li key={n.date + n.title}>{n.to ? <Link className="news-item" to={n.to}>{body}</Link> : <div className="news-item">{body}</div>}</li>;
        })}
      </ul>
      {items.length > SHOWN && (
        <button type="button" className="link news-more" onClick={() => setOpen(!open)}>
          {open ? "Réduire" : `Voir les ${items.length - SHOWN} autres nouveautés`}
        </button>
      )}
    </section>
  );
}
