import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { deckStats, deleteDeck, followDeck, listDecks, listFollows, unfollowDeck, type DeckStats, type FlashDeck } from "../api/flash";
import { useAuth } from "../auth/AuthProvider";
import { SubjectIcon } from "../components/SubjectIcon";
import { TrainingHeader } from "../components/TrainingHeader";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { DeckBrowser } from "../flash/DeckBrowser";
import { FlashReview, NEW_PER_SESSION } from "../flash/FlashReview";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";

const AnkiImport = lazy(() => import("../flash/AnkiImport").then((m) => ({ default: m.AnkiImport })));

// « Mes paquets » : paquets importés + paquets officiels ajoutés. En dessous, les paquets officiels
// pas encore ajoutés, en « Paquets suggérés » (un clic les ajoute à « Mes paquets »).
export function FlashcardsPage() {
  const { profile } = useAuth();
  const { lib, error: libError } = useLibrary();
  const data = useAsync(async () => {
    const [decks, stats, follows] = await Promise.all([listDecks(), deckStats(), listFollows()]);
    return { decks, stats: new Map(stats.map((s) => [s.deck_id, s])), follows };
  }, []);
  const [params, setParams] = useSearchParams();
  const [importing, setImporting] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canEdit = profile?.role === "admin" || profile?.role === "editor";

  const ues = useMemo(() => lib?.tags.filter((t) => t.category === "UE") ?? [], [lib]);
  const ueIds = useMemo(() => new Set(ues.map((t) => t.id)), [ues]);
  const decks = data.data?.decks ?? [];
  const follows = data.data?.follows ?? new Set<string>();
  // Paquets officiels de l'année de l'étudiant (sans matière : pour tous).
  const official = decks.filter((d) => d.owner === null && (!d.ue_tag_id || ueIds.has(d.ue_tag_id)));
  const mine = [...decks.filter((d) => d.owner !== null), ...official.filter((d) => follows.has(d.id))];
  const suggested = official.filter((d) => !follows.has(d.id));
  const running = decks.find((d) => d.id === params.get("paquet"));
  const browsing = decks.find((d) => d.id === params.get("cartes"));

  // Un paquet officiel ouvert directement (lien) rejoint « Mes paquets ».
  useEffect(() => {
    if (running && running.owner === null && data.data && !data.data.follows.has(running.id)) {
      followDeck(running.id).catch(() => undefined);
    }
  }, [running, data.data]);

  if (libError || data.error) return <ErrorBox message={(libError || data.error)!} />;
  if (!lib || !data.data) return <Spinner />;

  if (running) {
    return <FlashReview key={running.id} deck={running} onExit={() => { setParams({}); data.reload(); }}
      onBrowse={() => setParams({ cartes: running.id })} />;
  }
  if (browsing) {
    return <DeckBrowser key={browsing.id} deck={browsing} onExit={() => { setParams({}); data.reload(); }}
      onReview={() => setParams({ paquet: browsing.id })} />;
  }

  const stats = data.data.stats;
  const dueTotal = mine.reduce((n, d) => n + (stats.get(d.id)?.due ?? 0), 0);
  const ueName = (d: FlashDeck) => (d.ue_tag_id && lib.tagById.get(d.ue_tag_id)?.name) || "Toutes matières";
  const groups = new Map<string, FlashDeck[]>();
  for (const d of suggested) groups.set(ueName(d), [...(groups.get(ueName(d)) ?? []), d]);

  async function act(id: string, fn: () => Promise<void>) {
    setBusy(id);
    setError(null);
    try { await fn(); data.reload(); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }
  const add = (d: FlashDeck) => act(d.id, () => followDeck(d.id));
  const unfollow = (d: FlashDeck) => act(d.id, () => unfollowDeck(d.id));
  const remove = (d: FlashDeck) => {
    const official = d.owner === null;
    if (!confirm(official
      ? `Supprimer le paquet officiel « ${d.title} » pour tous les inscrits ? L'XP déjà gagnée est gardée.`
      : `Supprimer ton paquet « ${d.title} » et ses ${stats.get(d.id)?.cards ?? 0} cartes ? L'XP déjà gagnée est gardée.`)) return;
    act(d.id, () => deleteDeck(d.id));
  };

  return (
    <div className="page flash-page">
      <TrainingHeader />
      <p className="muted flash-intro">
        Révise tes cartes au bon moment, comme dans Anki : chaque carte revient juste avant que tu l'oublies.
        {dueTotal > 0 && <> Aujourd'hui : <strong>{plural(dueTotal, "carte")} à revoir</strong>.</>}
        {" "}Chaque carte révisée rapporte de l'XP (3 XP, 1 XP si elle est à revoir ; une fois par carte et par jour, 150 XP par jour au plus).
      </p>
      {error && <ErrorBox message={error} />}

      <section className="flash-section">
        <div className="flash-section-head">
          <h2>Mes paquets</h2>
          {!importing && <button type="button" className="btn primary chunky" onClick={() => setImporting(true)}>+ Importer d'Anki</button>}
        </div>
        {importing && (
          <Suspense fallback={<Spinner />}>
            <AnkiImport ues={ues} onCancel={() => setImporting(false)}
              onDone={(d) => { setImporting(false); data.reload(); setParams({ paquet: d.id }); }} />
          </Suspense>
        )}
        {!mine.length && !importing && (
          <Empty>Ajoute un paquet suggéré ci-dessous, ou importe tes propres paquets Anki pour les réviser ici et gagner de l'XP.</Empty>
        )}
        <div className="flash-decks">
          {mine.map((d) => (
            <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} label={d.owner === null ? ueName(d) : undefined}
              onOpen={() => setParams({ paquet: d.id })}
              actions={<>
                <button type="button" className="link flash-deck-cards" onClick={() => setParams({ cartes: d.id })}>📋 Cartes</button>
                {d.owner === null
                  ? <button type="button" className="link flash-deck-del" disabled={busy === d.id} onClick={() => unfollow(d)}>Retirer de mes paquets</button>
                  : <button type="button" className="link danger flash-deck-del" disabled={busy === d.id} onClick={() => remove(d)}>Supprimer</button>}
              </>} />
          ))}
        </div>
      </section>

      <section className="flash-section">
        <h2>Paquets suggérés</h2>
        {!suggested.length && (
          <Empty>{official.length ? "Tu as ajouté tous les paquets suggérés de ton année 👌" : "Les paquets suggérés de ton année arrivent bientôt."}</Empty>
        )}
        {[...groups].map(([name, list]) => (
          <div key={name} className="flash-group">
            <h3 className="flash-group-title"><SubjectIcon name={name} /> {name}</h3>
            <div className="flash-decks">
              {list.map((d) => (
                <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} suggested onOpen={() => add(d)}
                  actions={<>
                    <button type="button" className="btn primary flash-add" disabled={busy === d.id} onClick={() => add(d)}>+ Ajouter à mes paquets</button>
                    {canEdit && <button type="button" className="link danger flash-deck-del" disabled={busy === d.id} onClick={() => remove(d)}>Supprimer</button>}
                  </>} />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function DeckTile({ deck, stats, label, suggested, onOpen, actions }: {
  deck: FlashDeck; stats?: DeckStats; label?: string; suggested?: boolean; onOpen: () => void; actions?: React.ReactNode;
}) {
  const total = stats?.cards ?? 0;
  const due = stats?.due ?? 0;
  const fresh = Math.min(NEW_PER_SESSION, total - (stats?.seen ?? 0));
  const pct = total ? Math.round((100 * (stats?.seen ?? 0)) / total) : 0;
  return (
    <div className={"flash-deck" + (suggested ? " suggested" : "")}>
      <button type="button" className="flash-deck-main" onClick={onOpen} title={suggested ? "Ajouter à mes paquets" : "Réviser ce paquet"}>
        {label && <span className="flash-deck-ue"><SubjectIcon name={label} /> {label}</span>}
        <span className="flash-deck-title">{deck.title}</span>
        <span className="flash-deck-meta">{plural(total, "carte")}{deck.source ? ` · ${deck.source}` : ""}</span>
        {!suggested && (
          <>
            <span className="flash-deck-bar" aria-label={`${pct} % des cartes déjà vues`}><span style={{ width: `${pct}%` }} /></span>
            <span className="flash-deck-counts">
              <span className={"flash-due" + (due ? " on" : "")}>{due} à revoir</span>
              <span className="flash-fresh">{fresh} nouvelle{fresh > 1 ? "s" : ""}</span>
            </span>
          </>
        )}
      </button>
      {actions && <div className="flash-deck-actions">{actions}</div>}
    </div>
  );
}
