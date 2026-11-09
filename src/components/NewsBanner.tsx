import { useState } from "react";
import { Link } from "react-router-dom";
import type { NewsItem } from "../lib/news";

const SEEN_KEY = "nouveautes-vues"; // date de l'annonce la plus récente déjà ouverte
const SHOWN = 3;
const WEEK = 7 * 24 * 3600 * 1000;

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ }
}

const dateFr = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

// Onglet « Nouveautés » de l'accueil : un simple bouton avec le nombre d'annonces parues depuis la dernière
// ouverture (pour un nouvel inscrit : celles de la dernière semaine) ; la liste s'ouvre au clic.
export function NewsButton({ items, open, onToggle }: { items: NewsItem[]; open: boolean; onToggle: () => void }) {
  const [seen, setSeen] = useState(() => read(SEEN_KEY) ?? new Date(Date.now() - WEEK).toISOString().slice(0, 10));
  if (!items.length) return null;
  const fresh = items.filter((n) => n.date > seen).length;
  return (
    <button type="button" className={"home-chip news-chip" + (open ? " on" : "")} aria-expanded={open} onClick={() => {
      if (!open && items[0]) { write(SEEN_KEY, items[0].date); setSeen(items[0].date); }
      onToggle();
    }}>
      <span aria-hidden="true">✨</span> Nouveautés
      {fresh > 0 && <span className="chip-badge" aria-label={`${fresh} nouvelles`}>{fresh}</span>}
    </button>
  );
}

// Liste des annonces (ouverte depuis le bouton).
export function NewsPanel({ items, seen }: { items: NewsItem[]; seen?: string }) {
  const [all, setAll] = useState(false);
  const list = all ? items : items.slice(0, SHOWN);
  return (
    <section className="card news home-pop" aria-label="Nouveautés">
      <ul className="news-list">
        {list.map((n) => {
          const body = (
            <>
              <span className="news-icon" aria-hidden="true">{n.icon}</span>
              <span className="news-body">
                <strong>{n.title}</strong>
                {seen && n.date > seen && <span className="news-new">Nouveau</span>}
                <span className="news-text">{n.text}</span>
              </span>
              <span className="news-date">{dateFr(n.date)}</span>
            </>
          );
          return <li key={n.date + n.title}>{n.to ? <Link className="news-item" to={n.to}>{body}</Link> : <div className="news-item">{body}</div>}</li>;
        })}
      </ul>
      {items.length > SHOWN && (
        <button type="button" className="link news-more" onClick={() => setAll(!all)}>
          {all ? "Réduire" : `Voir les ${items.length - SHOWN} autres nouveautés`}
        </button>
      )}
    </section>
  );
}

export function seenNewsDate(): string {
  return read(SEEN_KEY) ?? new Date(Date.now() - WEEK).toISOString().slice(0, 10);
}
