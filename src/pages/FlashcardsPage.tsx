import { lazy, Suspense, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { deckStats, deleteDeck, listDecks, type DeckStats, type FlashDeck } from "../api/flash";
import { useAuth } from "../auth/AuthProvider";
import { SubjectIcon } from "../components/SubjectIcon";
import { TrainingHeader } from "../components/TrainingHeader";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { FlashReview, NEW_PER_SESSION } from "../flash/FlashReview";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";

const AnkiImport = lazy(() => import("../flash/AnkiImport").then((m) => ({ default: m.AnkiImport })));

export function FlashcardsPage() {
  const { profile } = useAuth();
  const { lib, error: libError } = useLibrary();
  const data = useAsync(async () => {
    const [decks, stats] = await Promise.all([listDecks(), deckStats()]);
    return { decks, stats: new Map(stats.map((s) => [s.deck_id, s])) };
  }, []);
  const [params, setParams] = useSearchParams();
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canEdit = profile?.role === "admin" || profile?.role === "editor";

  const ues = useMemo(() => lib?.tags.filter((t) => t.category === "UE") ?? [], [lib]);
  const ueIds = useMemo(() => new Set(ues.map((t) => t.id)), [ues]);
  const decks = data.data?.decks ?? [];
  // Paquets officiels de l'année de l'étudiant (sans matière : pour tous).
  const official = decks.filter((d) => d.owner === null && (!d.ue_tag_id || ueIds.has(d.ue_tag_id)));
  const mine = decks.filter((d) => d.owner !== null);
  const running = decks.find((d) => d.id === params.get("paquet"));

  if (libError || data.error) return <ErrorBox message={(libError || data.error)!} />;
  if (!lib || !data.data) return <Spinner />;

  if (running) {
    return <FlashReview key={running.id} deck={running} onExit={() => { setParams({}); data.reload(); }} />;
  }

  const groups = new Map<string, FlashDeck[]>();
  for (const d of official) {
    const name = (d.ue_tag_id && lib.tagById.get(d.ue_tag_id)?.name) || "Toutes matières";
    groups.set(name, [...(groups.get(name) ?? []), d]);
  }
  const stats = data.data.stats;
  const dueTotal = [...official, ...mine].reduce((n, d) => n + (stats.get(d.id)?.due ?? 0), 0);

  async function remove(d: FlashDeck) {
    if (!confirm(`Supprimer le paquet « ${d.title} » et ses ${stats.get(d.id)?.cards ?? 0} cartes ? L'XP déjà gagnée est gardée.`)) return;
    try { await deleteDeck(d.id); data.reload(); } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="page flash-page">
      <TrainingHeader />
      <p className="muted flash-intro">
        Révise tes cartes au bon moment, comme dans Anki : chaque carte revient juste avant que tu l'oublies.
        {dueTotal > 0 && <> Aujourd'hui : <strong>{plural(dueTotal, "carte")} à revoir</strong>.</>}
        {" "}Chaque carte révisée rapporte de l'XP (3 XP, 1 XP si elle est à revoir ; une fois par carte et par jour, 150 XP par jour au plus).
      </p>
      {error && <ErrorBox message={error} />}

      {importing && (
        <Suspense fallback={<Spinner />}>
          <AnkiImport ues={ues} onCancel={() => setImporting(false)}
            onDone={(d) => { setImporting(false); data.reload(); setParams({ paquet: d.id }); }} />
        </Suspense>
      )}

      <section className="flash-section">
        <h2>Paquets officiels</h2>
        {!official.length && <Empty>Les paquets officiels de ton année arrivent bientôt.</Empty>}
        {[...groups].map(([name, list]) => (
          <div key={name} className="flash-group">
            <h3 className="flash-group-title"><SubjectIcon name={name} /> {name}</h3>
            <div className="flash-decks">
              {list.map((d) => <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} onOpen={() => setParams({ paquet: d.id })}
                onDelete={canEdit ? () => remove(d) : undefined} />)}
            </div>
          </div>
        ))}
      </section>

      <section className="flash-section">
        <div className="flash-section-head">
          <h2>Mes paquets</h2>
          {!importing && <button type="button" className="btn primary chunky" onClick={() => setImporting(true)}>+ Importer d'Anki</button>}
        </div>
        {!mine.length && !importing && (
          <Empty>Tu as déjà des paquets Anki ? Importe-les ici pour les réviser sur le site et gagner de l'XP.</Empty>
        )}
        <div className="flash-decks">
          {mine.map((d) => <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} onOpen={() => setParams({ paquet: d.id })} onDelete={() => remove(d)} />)}
        </div>
      </section>
    </div>
  );
}

function DeckTile({ deck, stats, onOpen, onDelete }: { deck: FlashDeck; stats?: DeckStats; onOpen: () => void; onDelete?: () => void }) {
  const total = stats?.cards ?? 0;
  const due = stats?.due ?? 0;
  const fresh = Math.min(NEW_PER_SESSION, total - (stats?.seen ?? 0));
  const pct = total ? Math.round((100 * (stats?.seen ?? 0)) / total) : 0;
  return (
    <div className="flash-deck">
      <button type="button" className="flash-deck-main" onClick={onOpen}>
        <span className="flash-deck-title">{deck.title}</span>
        <span className="flash-deck-meta">{plural(total, "carte")}{deck.source ? ` · ${deck.source}` : ""}</span>
        <span className="flash-deck-bar" aria-label={`${pct} % des cartes déjà vues`}><span style={{ width: `${pct}%` }} /></span>
        <span className="flash-deck-counts">
          <span className={"flash-due" + (due ? " on" : "")}>{due} à revoir</span>
          <span className="flash-fresh">{fresh} nouvelle{fresh > 1 ? "s" : ""}</span>
        </span>
      </button>
      {onDelete && <button type="button" className="link danger flash-deck-del" onClick={onDelete} aria-label={`Supprimer ${deck.title}`}>Supprimer</button>}
    </div>
  );
}
