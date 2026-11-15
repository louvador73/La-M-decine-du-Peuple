import { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { useSearchParams } from "react-router-dom";
import { TrainingHeader } from "../components/TrainingHeader";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { FOLDER_ICON, TagFolders } from "../components/TagFolders";
import { plural } from "../lib/format";
import { clearSession, loadSession, restorable, sessionDone, sessionKey, type SavedSlot } from "../lib/savedSession";
import { unseenFirst } from "../lib/shuffle";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question, QuestionType } from "../types";

type Seen = "all" | "new" | "failed";
type Order = "source" | "random";

interface Config {
  ueId: string;
  sourceId: string;
  difficulty: string; // id du tag « Difficulté » choisi, ou "all"
  tagIds: string[];
  type: QuestionType | "all";
  seen: Seen;
  order: Order;
  count: number; // 0 = tous
  timed: boolean;
  exam: boolean; // mode examen : correction à la fin (ex-« colle »)
}

const DEFAULTS: Config = { ueId: "all", sourceId: "all", difficulty: "all", tagIds: [], type: "all", seen: "all", order: "random", count: 20, timed: false, exam: false };

// Rangement : d'abord l'UE, puis l'origine des QCM (IA ou annales), puis les autres tags.
const SOURCE_LABEL: Record<string, string> = { Claude: "Générés par IA (Claude)", "Faculté": "Annales des profs" };
const SOURCE_ORDER = ["Claude", "Faculté"];
const rank = (name: string) => (SOURCE_ORDER.includes(name) ? SOURCE_ORDER.indexOf(name) : SOURCE_ORDER.length);
// Difficulté : tags de la catégorie « Difficulté », du plus facile au plus difficile.
const LEVELS = ["Facile", "Moyen", "Difficile"];
const LEVEL_ICON: Record<string, string> = { Facile: "🟢", Moyen: "🟠", Difficile: "🔴" };
const levelRank = (name: string) => (LEVELS.includes(name) ? LEVELS.indexOf(name) : LEVELS.length);

// Une seule page pour les QCM isolés : avant chaque session, on choisit la correction (après chaque question
// ou en mode examen, à la fin), le nombre de QCM et le chronomètre. /libre?examen=1 arrive en mode examen chronométré.
export function StudyPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [params] = useSearchParams();
  const [cfg, setCfg] = useState<Config>(() => (params.get("examen") ? { ...DEFAULTS, exam: true, timed: true } : DEFAULTS));
  const mode = cfg.exam ? "colle" : "libre";
  const [running, setRunning] = useState<Question[] | null>(null);
  const [resume, setResume] = useState<{ slots: SavedSlot[]; idx: number; startedAt: number } | null>(null);
  const { profile } = useAuth();
  const key = profile ? sessionKey(profile.id) : undefined;
  const [savedTick, setSavedTick] = useState(0);
  // Session laissée en cours (page quittée, onglet fermé…) : proposée en haut de la page.
  const saved = useMemo(() => {
    if (!key || !lib || running) return null;
    const s = loadSession(key);
    return s ? restorable(s, new Map(lib.questions.map((q) => [q.id, q]))) : null;
    // savedTick : relire après « Abandonner » ou la fin d'une session.
  }, [key, lib, running, savedTick]);

  // Les questions des dossiers progressifs se font en bloc, dans l'onglet Dossiers.
  const single = useMemo(() => lib?.questions.filter((q) => !q.case_id) ?? [], [lib]);

  // UE ayant au moins un QCM isolé (une UE vidée, comme les annales retirées après les partiels, n'apparaît pas).
  const ues = useMemo(() => lib?.tags.filter((t) => t.category === "UE" && single.some((q) => q.tag_ids.includes(t.id))) ?? [], [lib, single]);
  const sources = useMemo(() => (lib?.tags.filter((t) => t.category === "Source") ?? [])
    .sort((a, b) => rank(a.name) - rank(b.name)), [lib]);
  const levels = useMemo(() => (lib?.tags.filter((t) => t.category === "Difficulté") ?? [])
    .sort((a, b) => levelRank(a.name) - levelRank(b.name)), [lib]);
  const otherTags = useMemo(() => lib?.tags.filter((t) => !["UE", "Source", "Difficulté"].includes(t.category)) ?? [], [lib]);

  const inUe = useMemo(() => single.filter((q) => cfg.ueId === "all" || q.tag_ids.includes(cfg.ueId)), [single, cfg.ueId]);
  const inSource = useMemo(() => inUe.filter((q) => cfg.sourceId === "all" || q.tag_ids.includes(cfg.sourceId)),
    [inUe, cfg.sourceId]);
  const inLevel = useMemo(() => inSource.filter((q) => cfg.difficulty === "all" || q.tag_ids.includes(cfg.difficulty)),
    [inSource, cfg.difficulty]);

  const pool = useMemo(() => {
    if (!progress) return [];
    return inLevel.filter((q) => {
      if (cfg.tagIds.length && !q.tag_ids.some((t) => cfg.tagIds.includes(t))) return false;
      if (cfg.type !== "all" && q.type !== cfg.type) return false;
      const last = progress.lastByQuestion.get(q.id);
      if (cfg.seen === "new" && last) return false;
      if (cfg.seen === "failed" && (!last || last.score === 1)) return false;
      return true;
    });
  }, [inLevel, progress, cfg]);

  const countWith = (qs: Question[], id: string) => qs.filter((q) => q.tag_ids.includes(id)).length;

  // Nombre de QCM disponibles par tag dans l'UE, l'origine et la difficulté choisies.
  const tagCounts = useMemo(() => {
    const m = new Map<string, number>();
    inLevel.forEach((q) => q.tag_ids.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
    return m;
  }, [inLevel]);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.map((q) => q.id).join()}
        mode={mode} questions={running} tags={lib.tagById} timed={cfg.timed}
        resumeKey={key} resume={resume ?? undefined}
        onExit={() => { setRunning(null); setResume(null); setSavedTick((n) => n + 1); reload(); }}
      />
    );
  }

  const set = (p: Partial<Config>) => setCfg((c) => ({ ...c, ...p }));
  const size = cfg.count ? Math.min(cfg.count, pool.length) : pool.length;

  function start() {
    // Aléatoire (par défaut) : nouveau tirage à chaque session, les QCM jamais faits passent devant.
    const ordered = cfg.order === "random" ? unseenFirst(pool, (id) => progress!.lastByQuestion.has(id)) : pool;
    if (key) clearSession(key); // une nouvelle session remplace celle laissée en cours
    setResume(null);
    setRunning(cfg.count ? ordered.slice(0, cfg.count) : ordered);
  }

  function resumeSaved() {
    if (!saved) return;
    setCfg((c) => ({ ...c, exam: saved.exam, timed: saved.timed }));
    setResume({ slots: saved.slots, idx: saved.idx, startedAt: saved.startedAt });
    setRunning(saved.questions);
  }

  return (
    <>
      <TrainingHeader />
      {saved && (
        <section className="card resume-card">
          <div>
            <div className="eyebrow">⏸️ Session en cours · {saved.exam ? "mode examen" : "correction après chaque question"}</div>
            <strong>{sessionDone(saved.slots)} / {plural(saved.questions.length, "QCM")} faits</strong>
            <span className="muted small"> · laissée le {new Date(saved.savedAt).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <div className="actions">
            <button type="button" className="btn primary chunky" onClick={resumeSaved}>▶ Reprendre où j'en étais</button>
            <button type="button" className="btn" onClick={() => {
              if (!confirm(saved.exam ? "Abandonner cette session ? Tes réponses du mode examen ne seront pas enregistrées." : "Abandonner cette session ? Les QCM déjà corrigés restent enregistrés.")) return;
              clearSession(key!); setSavedTick((n) => n + 1);
            }}>Abandonner</button>
          </div>
        </section>
      )}
      <p className="muted">Choisis tes QCM, puis la façon de les faire : corrigés un par un, ou en mode examen comme le jour J. Les QCM ratés partent en ancrage.</p>

      <section className="card">
        <h3><span className="step">1</span> UE</h3>
        <FolderTiles
          items={[["all", "Toutes les UE", single.length], ...ues.map((t) => [t.id, t.name, countWith(single, t.id)] as const)]}
          value={cfg.ueId} onChange={(ueId) => set({ ueId, sourceId: "all", difficulty: "all", tagIds: [] })} />

        <h3><span className="step">2</span> Origine des QCM</h3>
        <FolderTiles
          items={[["all", "Toutes", inUe.length],
            ...sources.map((t) => [t.id, SOURCE_LABEL[t.name] ?? t.name, countWith(inUe, t.id)] as const)]}
          value={cfg.sourceId} onChange={(sourceId) => set({ sourceId, difficulty: "all", tagIds: [] })} />

        {levels.length > 0 && <>
          <h3><span className="step">3</span> Difficulté</h3>
          <div className="chips level-chips">
            {[["all", "Toutes", inSource.length] as const,
              ...levels.map((t) => [t.id, `${LEVEL_ICON[t.name] ?? ""} ${t.name}`.trim(), countWith(inSource, t.id)] as const)]
              .filter(([id, , n]) => n > 0 || id === cfg.difficulty || id === "all")
              .map(([id, name, n]) => (
                <button type="button" key={id} className={"chip" + (cfg.difficulty === id ? " on" : "")}
                  aria-pressed={cfg.difficulty === id} onClick={() => set({ difficulty: id, tagIds: [] })}>
                  {name} <span className="muted small">· {n}</span>
                </button>
              ))}
          </div>
        </>}

        <h3><span className="step">{levels.length ? 4 : 3}</span> Tags <span className="muted small">(facultatif)</span></h3>
        <TagFolders tags={otherTags} selected={cfg.tagIds} onChange={(tagIds) => set({ tagIds })} counts={tagCounts} />

        <h3><span className="step">{levels.length ? 5 : 4}</span> Réglages</h3>
        <div className="settings">
        <div className="setting-label">Type de question</div>
        <Chips value={cfg.type} onChange={(type) => set({ type })} options={[
          ["all", "Tous"], ["multiple", "Réponses multiples"], ["single", "Réponse unique"], ["qroc", "QROC"]]} />

        <div className="setting-label">QCM</div>
        <Chips value={cfg.seen} onChange={(seen) => set({ seen })} options={[
          ["all", "Tous"], ["new", "Jamais faits"], ["failed", "Ratés la dernière fois"]]} />

        <div className="setting-label">Ordre</div>
        <Chips value={cfg.order} onChange={(order) => set({ order })} options={[
          ["random", "Aléatoire (jamais faits d'abord)"], ["source", "Ordre des annales"]]} />

        </div>

        <h3><span className="step">{levels.length ? 6 : 5}</span> Ta session</h3>
        <div className="settings">
        <div className="setting-label">Correction</div>
        <Chips value={cfg.exam ? 1 : 0} onChange={(v) => set({ exam: v === 1 })} options={[
          [0, "Après chaque question"], [1, "Mode examen (à la fin)"]]} />
        <div className="setting-label">Nombre de QCM</div>
        <Chips value={cfg.count} onChange={(count) => set({ count })} options={[
          [10, "10"], [20, "20"], [40, "40"], [0, "Tous"]]} />
        <div className="setting-label">Chronomètre</div>
        <Chips value={cfg.timed ? 1 : 0} onChange={(v) => set({ timed: v === 1 })} options={[[1, "Oui"], [0, "Non"]]} />
        </div>

        <div className="actions start-bar">
          <button type="button" className="btn primary block start-btn" disabled={!size} onClick={start}>
            {size ? `Commencer (${plural(size, "QCM")})` : "Aucun QCM avec ces filtres"}
          </button>
        </div>
      </section>
    </>
  );
}

// Une rangée de dossiers à choix unique (UE, origine). Les dossiers vides sont masqués, sauf celui choisi.
function FolderTiles({ items, value, onChange }: {
  items: (readonly [string, string, number])[]; value: string; onChange: (id: string) => void;
}) {
  return (
    <div className="folders">
      {items.filter(([id, , n]) => n > 0 || id === value || id === "all").map(([id, name, n]) => (
        <button type="button" key={id} className={"folder bank-tile" + (value === id ? " on" : "")}
          aria-pressed={value === id} onClick={() => onChange(id)}>
          {FOLDER_ICON}
          <span className="folder-name">{name}</span>
          <span className="muted small">{plural(n, "QCM")}</span>
        </button>
      ))}
    </div>
  );
}
