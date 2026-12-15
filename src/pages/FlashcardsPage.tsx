import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { communityDecks, levelLabel, setDeckShared, type CommunityDeck } from "../api/contrib";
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

// « Mes paquets » : paquets importés + paquets officiels ou partagés ajoutés. En dessous, les paquets officiels
// pas encore ajoutés, en « Paquets suggérés » (un clic les ajoute à « Mes paquets »), puis les « Paquets de la communauté »
// (paquets personnels partagés par les étudiants de son année, 15/12).
export function FlashcardsPage() {
  const { profile } = useAuth();
  const { lib, error: libError } = useLibrary();
  const data = useAsync(async () => {
    const [decks, stats, follows, subs, community] = await Promise.all([listDecks(), deckStats(), listFollows(), subdeckStats(), communityDecks()]);
    const byDeck = new Map<string, typeof subs>();
    for (const s of subs) byDeck.set(s.deck_id, [...(byDeck.get(s.deck_id) ?? []), s]);
    const trees = new Map([...byDeck].map(([id, list]) => [id, subdeckTree(list)]));
    return { decks, stats: new Map(stats.map((s) => [s.deck_id, s])), follows, trees, community: new Map(community.map((c) => [c.id, c])) };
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
  // Paquets partagés par d'autres étudiants (15/12) : ceux de son année, les plus ajoutés d'abord.
  const community = data.data?.community ?? new Map<string, CommunityDeck>();
  const others = decks.filter((d) => d.owner !== null && d.owner !== profile?.id && d.shared);
  const own = decks.filter((d) => d.owner !== null && d.owner === profile?.id);
  const mine = [...own, ...official.filter((d) => follows.has(d.id)), ...others.filter((d) => follows.has(d.id))];
  const suggested = official.filter((d) => !follows.has(d.id));
  const shared = others.filter((d) => !follows.has(d.id) && (!d.ue_tag_id || ueIds.has(d.ue_tag_id)))
    .sort((a, b) => (community.get(b.id)?.followers ?? 0) - (community.get(a.id)?.followers ?? 0) || a.title.localeCompare(b.title));
  const running = decks.find((d) => d.id === params.get("paquet"));
  const browsing = decks.find((d) => d.id === params.get("cartes"));

  // Un paquet officiel ouvert directement (lien) rejoint « Mes paquets ».
  useEffect(() => {
    if (running && (running.owner === null || (running.shared && running.owner !== profile?.id)) && data.data && !data.data.follows.has(running.id)) {
      followDeck(running.id).catch(() => undefined);
    }
  }, [running, data.data, profile?.id]);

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
  const unshare = (d: FlashDeck) => {
    if (!confirm(`Retirer « ${d.title} » des paquets de la communauté ? Les étudiants qui l'ont ajouté ne le verront plus.`)) return;
    act(d.id, () => setDeckShared(d.id, false));
  };
  const byWho = (d: FlashDeck) => { const c = community.get(d.id); return c ? `par ${c.author}${c.author_level ? ` (${levelLabel(c.author_level)})` : ""}` : undefined; };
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
            <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} label={d.owner !== profile?.id ? ueName(d) : undefined}
              by={d.owner !== null && d.owner !== profile?.id ? byWho(d) : undefined}
              subdecks={data.data!.trees.get(d.id)}
              onOpen={() => setParams({ paquet: d.id })}
              onOpenSub={(paths) => setParams({ paquet: d.id, sous: paths })}
              actions={<>
                <button type="button" className="link flash-deck-cards" onClick={() => setParams({ cartes: d.id })}>📋 Cartes</button>
                {d.owner !== profile?.id
                  ? <button type="button" className="link flash-deck-del" disabled={busy === d.id} onClick={() => unfollow(d)}>Retirer de mes paquets</button>
                  : <>
                    <ShareControl deck={d} cards={stats.get(d.id)?.cards ?? 0} followers={community.get(d.id)?.followers ?? 0} ues={ues}
                      onChange={() => data.reload()} onError={setError} />
                    <button type="button" className="link danger flash-deck-del" disabled={busy === d.id} onClick={() => remove(d)}>Supprimer</button>
                  </>}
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

      <section className="flash-section" data-testid="community-decks">
        <h2>Paquets de la communauté</h2>
        <p className="muted small">Les paquets partagés par les étudiants, les plus ajoutés d'abord. Partage les tiens avec « 🌍 Partager » dans Mes paquets.</p>
        {!shared.length && <Empty>{others.length ? "Tu as ajouté tous les paquets partagés de ton année 👌" : "Aucun paquet partagé pour l'instant : sois le premier ou la première !"}</Empty>}
        <div className="flash-decks">
          {shared.map((d) => {
            const c = community.get(d.id);
            return (
              <DeckTile key={d.id} deck={d} stats={stats.get(d.id)} suggested label={ueName(d)} by={byWho(d)} onOpen={() => add(d)}
                extra={<span className="flash-deck-followers">👥 {c?.followers ?? 0} ajout{(c?.followers ?? 0) > 1 ? "s" : ""}</span>}
                actions={<>
                  <button type="button" className="btn primary flash-add" disabled={busy === d.id} onClick={() => add(d)}>+ Ajouter à mes paquets</button>
                  {canEdit && <button type="button" className="link danger flash-deck-del" disabled={busy === d.id} onClick={() => unshare(d)}>Retirer du partage</button>}
                </>} />
            );
          })}
        </div>
      </section>
    </div>
  );
}

// « 🌍 Partager » un paquet personnel (10 cartes au moins, matière obligatoire) ; partagé : nombre d'ajouts et « Ne plus partager ».
function ShareControl({ deck, cards, followers, ues, onChange, onError }: {
  deck: FlashDeck; cards: number; followers: number; ues: { id: string; name: string }[]; onChange: () => void; onError: (m: string | null) => void;
}) {
  const [picking, setPicking] = useState(false);
  const [ue, setUe] = useState(deck.ue_tag_id ?? "");
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setBusy(true); onError(null);
    try { await fn(); setPicking(false); onChange(); } catch (e) { onError((e as Error).message); } finally { setBusy(false); }
  }
  if (deck.shared) {
    return (
      <span className="flash-shared">
        <span className="flash-shared-on" title="Visible dans les paquets de la communauté">🌍 Partagé · {followers} ajout{followers > 1 ? "s" : ""}</span>
        <button type="button" className="link" disabled={busy} onClick={() => run(() => setDeckShared(deck.id, false))}>Ne plus partager</button>
      </span>
    );
  }
  if (!picking) {
    return <button type="button" className="link flash-share" disabled={busy} onClick={() => {
      if (cards < 10) { onError("Un paquet partagé doit avoir au moins 10 cartes."); return; }
      setPicking(true);
    }}>🌍 Partager</button>;
  }
  return (
    <span className="flash-share-box">
      <select className="input" value={ue} onChange={(e) => setUe(e.target.value)} aria-label="Matière du paquet">
        <option value="">Matière du paquet…</option>
        {ues.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <button type="button" className="btn primary" disabled={busy || !ue} onClick={() => run(() => setDeckShared(deck.id, true, ue))}>Partager avec ma promo</button>
      <button type="button" className="link" onClick={() => setPicking(false)}>Annuler</button>
    </span>
  );
}

function DeckTile({ deck, stats, label, by, extra, suggested, subdecks, onOpen, onOpenSub, actions }: {
  deck: FlashDeck; stats?: DeckStats; label?: string; by?: string; extra?: React.ReactNode; suggested?: boolean; subdecks?: SubdeckRow[];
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
        {by && <span className="flash-deck-by">✍️ {by}</span>}
        {extra}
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
