import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { deckStats, deleteDeck, followDeck, listDecks, listFollows, subdeckStats, unfollowDeck, type DeckStats, type FlashDeck } from "../api/flash";
import { useAuth } from "../auth/AuthProvider";
import { SubjectIcon } from "../components/SubjectIcon";
import { TrainingHeader } from "../components/TrainingHeader";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { DeckBrowser } from "../flash/DeckBrowser";
import { FlashReview, NEW_PER_SESSION } from "../flash/FlashReview";
import { plural } from "../lib/format";
import { subdeckTree, type SubdeckRow } from "../lib/subdecks";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";

const AnkiImport = lazy(() => import("../flash/AnkiImport").then((m) => ({ default: m.AnkiImport })));

// « Mes paquets » : paquets importés + paquets officiels ajoutés. En dessous, les paquets officiels
// pas encore ajoutés, en « Paquets suggérés » (un clic les ajoute à « Mes paquets »).
export function FlashcardsPage() {
  const { profile } = useAuth();
  const { lib, error: libError } = useLibrary();
  const data = useAsync(async () => {
    const [decks, stats, follows, subs] = await Promise.all([listDecks(), deckStats(), listFollows(), subdeckStats()]);
    const byDeck = new Map<string, typeof subs>();
    for (const s of subs) byDeck.set(s.deck_id, [...(byDeck.get(s.deck_id) ?? []), s]);
    const trees = new Map([...byDeck].map(([id, list]) => [id, subdeckTree(list)]));
    return { decks, stats: new Map(stats.map((s) => [s.deck_id, s])), follows, trees };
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
    const sous = params.getAll("sous");
    return <FlashReview key={running.id + sous.join("|")} deck={running} subdecks={sous} onExit={() => { setParams({}); data.reload(); }}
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
              subdecks={data.data!.trees.get(d.id)}
              onOpen={() => setParams({ paquet: d.id })}
              onOpenSub={(paths) => setParams({ paquet: d.id, sous: paths })}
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

function DeckTile({ deck, stats, label, suggested, subdecks, onOpen, onOpenSub, actions }: {
  deck: FlashDeck; stats?: DeckStats; label?: string; suggested?: boolean; subdecks?: SubdeckRow[];
  onOpen: () => void; onOpenSub?: (paths: string[]) => void; actions?: React.ReactNode;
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
      {!suggested && subdecks && subdecks.length > 0 && onOpenSub && <SubdeckList rows={subdecks} onOpen={onOpenSub} />}
      {suggested && subdecks && subdecks.length > 0 && (
        <span className="flash-deck-meta">{plural(subdecks.filter((r) => r.depth === 0).length, "sous-paquet")}</span>
      )}
      {actions && <div className="flash-deck-actions">{actions}</div>}
    </div>
  );
}

// Sous-paquets d'un paquet, comme l'arbre d'Anki : réviser un sous-paquet seul (avec les siens),
// ou cocher plusieurs sous-paquets pour les réviser ensemble.
function SubdeckList({ rows, onOpen }: { rows: SubdeckRow[]; onOpen: (paths: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const top = rows.filter((r) => r.depth === 0).length;
  // Cocher un sous-paquet couvre déjà ses enfants : on ne garde que les plus hauts cochés.
  const covered = (path: string) => picked.some((p) => path !== p && path.startsWith(p + "::"));
  const toggle = (path: string) => setPicked((l) => l.includes(path) ? l.filter((p) => p !== path) : [...l.filter((p) => !p.startsWith(path + "::")), path]);
  return (
    <div className="flash-subdecks">
      <button type="button" className="link flash-subdecks-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? "▾" : "▸"} {plural(top, "sous-paquet")}
      </button>
      {open && (
        <>
          <ul className="flash-subdeck-list">
            {rows.map((r) => {
              const fresh = r.cards - r.seen;
              return (
                <li key={r.path} className="flash-subdeck" style={{ paddingLeft: `${r.depth * 18}px` }}>
                  <input type="checkbox" aria-label={`Choisir ${r.name}`} checked={picked.includes(r.path) || covered(r.path)}
                    disabled={covered(r.path)} onChange={() => toggle(r.path)} />
                  <button type="button" className="flash-subdeck-name" title="Réviser ce sous-paquet" onClick={() => onOpen([r.path])}>{r.name}</button>
                  <span className="flash-subdeck-counts">
                    <span className={"flash-due" + (r.due ? " on" : "")} title="À revoir">{r.due}</span>
                    <span className="flash-fresh" title="Nouvelles">{fresh}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flash-subdeck-actions">
            {picked.length
              ? <button type="button" className="btn primary flash-add" onClick={() => onOpen(picked)}>Réviser la sélection ({plural(picked.length, "sous-paquet")})</button>
              : <span className="muted small">Touche un nom pour le réviser seul, ou coche plusieurs sous-paquets pour les réviser ensemble.</span>}
          </div>
        </>
      )}
    </div>
  );
}
