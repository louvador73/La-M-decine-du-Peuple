// Liste des cartes d'un paquet, comme le « Parcourir » d'Anki : recherche, filtre par état,
// modifier / supprimer (paquets qu'on peut écrire), suspendre / réactiver (tout paquet), ajouter une carte.
import { useEffect, useMemo, useState } from "react";
import { addCard, deckCards, deckWritable, deleteCard, setSuspended, updateCard, type FlashCard, type FlashDeck } from "../api/flash";
import { useAuth } from "../auth/AuthProvider";
import { ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { sanitizeHtml } from "../lib/sanitize";
import { DAY, startOfDay } from "../lib/srs";
import { CardEditor } from "./CardEditor";
import { CardMenu } from "./CardMenu";
import { inSubdeck, subdeckTree } from "../lib/subdecks";

type Filter = "all" | "new" | "due" | "learned" | "suspended";
export type CardState = "new" | "due" | "learned" | "suspended";

export function cardState(c: FlashCard, now = Date.now()): CardState {
  if (c.suspended) return "suspended";
  if (!c.schedule) return "new";
  return c.schedule.due < startOfDay(now) + DAY ? "due" : "learned";
}

const STATE_LABEL: Record<CardState, string> = { new: "Nouvelle", due: "À revoir", learned: "Apprise", suspended: "Suspendue" };
const text = (html: string) => html.replace(/<br\s*\/?>|<\/(p|div|li)>/gi, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

export function DeckBrowser({ deck, onExit, onReview }: { deck: FlashDeck; onExit: () => void; onReview: () => void }) {
  const { profile } = useAuth();
  const canEdit = profile?.role === "admin" || profile?.role === "editor";
  const writable = deckWritable(deck, profile?.id, canEdit);
  const [cards, setCards] = useState<FlashCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [limit, setLimit] = useState(100);
  const [sub, setSub] = useState("");

  const load = () => deckCards(deck.id).then(setCards).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, [deck.id]);

  const subRows = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of cards ?? []) if (c.subdeck) n.set(c.subdeck, (n.get(c.subdeck) ?? 0) + 1);
    return subdeckTree([...n].map(([subdeck, k]) => ({ subdeck, cards: k, seen: 0, due: 0 })));
  }, [cards]);
  const inSub = (c: FlashCard) => !sub || inSubdeck(c.subdeck, sub);
  const counts = useMemo(() => {
    const n = { all: 0, new: 0, due: 0, learned: 0, suspended: 0 } as Record<Filter, number>;
    for (const c of cards ?? []) if (inSub(c)) { n.all++; n[cardState(c)]++; }
    return n;
  }, [cards, sub]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (cards ?? []).filter((c) => inSub(c) && (filter === "all" || cardState(c) === filter)
      && (!needle || text(c.front + " " + c.back).toLowerCase().includes(needle)));
  }, [cards, q, filter, sub]);

  if (error && !cards) return <ErrorBox message={error} />;
  if (!cards) return <Spinner />;

  async function act(id: string, fn: () => Promise<void>) {
    setBusy(id);
    setError(null);
    try { await fn(); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }
  const toggleSuspend = (c: FlashCard) => act(c.id, async () => {
    await setSuspended(c.id, !c.suspended);
    setCards((l) => l?.map((x) => (x.id === c.id ? { ...x, suspended: !c.suspended } : x)) ?? null);
  });
  const remove = (c: FlashCard) => {
    if (!confirm(`Supprimer cette carte du paquet${deck.owner === null ? " pour tous les inscrits" : ""} ? Cette action est définitive.`)) return;
    act(c.id, async () => { await deleteCard(c.id); setCards((l) => l?.filter((x) => x.id !== c.id) ?? null); });
  };

  const FILTERS: { f: Filter; label: string }[] = [
    { f: "all", label: "Toutes" }, { f: "new", label: "Nouvelles" }, { f: "due", label: "À revoir" },
    { f: "learned", label: "Apprises" }, { f: "suspended", label: "Suspendues" },
  ];

  return (
    <section className="flash-browser">
      <div className="session-head">
        <button type="button" className="link" onClick={onExit}>← Mes paquets</button>
        <span className="flash-deck-name">{deck.title}</span>
        <button type="button" className="btn primary chunky" onClick={onReview}>Réviser</button>
      </div>
      <p className="muted small">
        {plural(cards.length, "carte")} · {counts.new} nouvelle{counts.new > 1 ? "s" : ""} · {counts.due} à revoir · {counts.learned} apprise{counts.learned > 1 ? "s" : ""}
        {counts.suspended ? ` · ${counts.suspended} suspendue${counts.suspended > 1 ? "s" : ""}` : ""}.
        {!writable && " Paquet officiel : tu peux suspendre une carte pour ne plus la revoir ; les corrections passent par l'équipe (bouton « 💬 Avis »)."}
      </p>
      {error && <div className="alert bad">{error}</div>}

      <div className="flash-browser-tools">
        {subRows.length > 0 && (
          <select className="input flash-browser-sub" value={sub} onChange={(e) => setSub(e.target.value)} aria-label="Sous-paquet">
            <option value="">Tous les sous-paquets</option>
            {subRows.map((r) => <option key={r.path} value={r.path}>{"\u00a0\u00a0".repeat(r.depth) + r.name} ({r.cards})</option>)}
          </select>
        )}
        <input className="input" type="search" placeholder="Rechercher dans les cartes…" value={q} onChange={(e) => setQ(e.target.value)} />
        {writable && editing !== "new" && <button type="button" className="btn" onClick={() => setEditing("new")}>+ Ajouter une carte</button>}
      </div>
      <div className="chips flash-filters">
        {FILTERS.map(({ f, label }) => (
          <button key={f} type="button" className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {label} <span className="chip-n">{counts[f]}</span>
          </button>
        ))}
      </div>

      {editing === "new" && (
        <CardEditor title="Nouvelle carte" front="" back="" saveLabel="Ajouter" onCancel={() => setEditing(null)}
          onSave={async (front, back) => {
            const pos = cards.reduce((m, c) => Math.max(m, c.pos), -1) + 1;
            const subdeck = sub || null;
            const id = await addCard(deck.id, pos, front, back, subdeck);
            setCards((l) => [...(l ?? []), { id, pos, front, back, schedule: null, suspended: false, subdeck }]);
            setEditing(null);
          }} />
      )}

      {!shown.length && <p className="muted center">Aucune carte{q ? " ne correspond à ta recherche" : " ici"}.</p>}
      <ul className="flash-browser-list">
        {shown.slice(0, limit).map((c) => {
          const st = cardState(c);
          if (editing === c.id) {
            return (
              <li key={c.id}>
                <CardEditor title="Modifier la carte" front={c.front} back={c.back} onCancel={() => setEditing(null)}
                  onSave={async (front, back) => {
                    await updateCard(c.id, front, back);
                    setCards((l) => l?.map((x) => (x.id === c.id ? { ...x, front, back } : x)) ?? null);
                    setEditing(null);
                  }} />
              </li>
            );
          }
          return (
            <li key={c.id} className={"flash-browser-card" + (c.suspended ? " suspended" : "")}>
              <div className="flash-browser-sides">
                <div className="flash-browser-front" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.front) }} />
                <div className="flash-browser-back muted" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.back) }} />
              </div>
              <div className="flash-browser-actions">
                <span className={`flash-state ${st}`}>{STATE_LABEL[st]}</span>
                {c.subdeck && !sub && <span className="muted small flash-browser-subname">{c.subdeck.split("::").join(" › ")}</span>}
              </div>
              <CardMenu disabled={busy === c.id} items={[
                ...(writable ? [{ label: "✏️ Modifier", onClick: () => setEditing(c.id) }] : []),
                { label: c.suspended ? "▶ Réactiver" : "⏸ Suspendre", onClick: () => toggleSuspend(c) },
                ...(writable ? [{ label: "🗑 Supprimer", onClick: () => remove(c), danger: true }] : []),
              ]} />
            </li>
          );
        })}
      </ul>
      {shown.length > limit && (
        <div className="actions center">
          <button type="button" className="btn" onClick={() => setLimit((n) => n + 100)}>Afficher plus ({shown.length - limit} restantes)</button>
        </div>
      )}
    </section>
  );
}
