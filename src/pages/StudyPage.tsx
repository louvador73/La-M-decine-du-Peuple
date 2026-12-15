import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { caseQuestions } from "../api/content";
import { useAuth } from "../auth/AuthProvider";
import { SubjectIcon } from "../components/SubjectIcon";
import { TrainingHeader } from "../components/TrainingHeader";
import { answeredToday, HESS_DAILY, useAccess } from "../lib/access";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { fmtScore, plural } from "../lib/format";
import { clearSession, loadSession, restorable, sessionDone, sessionKey, type SavedSlot } from "../lib/savedSession";
import { unseenFirst } from "../lib/shuffle";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question, QuestionType, Tag } from "../types";

type Seen = "all" | "new" | "failed";
type Order = "source" | "random";
type Format = "qcm" | "annales" | "dossiers";

interface Config {
  ueId: string;
  sourceId: string;
  format: Format;
  sepiId: string; // id du tag « SEPI » choisi, ou "all"
  annaleId: string; // format « annales » : id du tag « Annales » choisi (une SQI d'une année, une annale UNESS…), ou ""
  difficulty: string; // id du tag « Difficulté » choisi, ou "all"
  type: QuestionType | "all";
  seen: Seen;
  order: Order;
  count: number; // 0 = tous
  timed: boolean;
  exam: boolean; // mode examen : correction à la fin (ex-« colle »)
}

const DEFAULTS: Config = { ueId: "all", sourceId: "all", format: "qcm", sepiId: "all", annaleId: "", difficulty: "all", type: "all", seen: "all", order: "random", count: 20, timed: false, exam: false };

// Origine des QCM (tags « Source ») : annales des profs d'abord, puis l'IA, puis les QCM envoyés par des étudiants.
const SOURCES: Record<string, { label: string; hint: string; icon: string }> = {
  "Faculté": { label: "Annales des profs", hint: "Débriefs et UNESS, avec le corrigé", icon: "🎓" },
  Claude: { label: "Générés par IA", hint: "Rédigés d'après le cours, en 3 niveaux", icon: "✨" },
  "SEPI présentiel": { label: "SEPI présentiels", hint: "Les questions posées en SEPI présentiel, d'après les retrans", icon: "🏫" },
  "Proposé par les étudiants": { label: "Questions des étudiants", hint: "Proposées par des étudiants, relues par l'équipe", icon: "✍️" },
};
const sourceInfo = (name: string) => SOURCES[name] ?? { label: name, hint: "Proposés par un étudiant", icon: "🧑‍🎓" };
const sourceRank = (name: string) => { const i = Object.keys(SOURCES).indexOf(name); return i < 0 ? 9 : i; };
// Difficulté : tags de la catégorie « Difficulté », du plus facile au plus difficile.
const LEVELS = ["Facile", "Moyen", "Difficile"];
const LEVEL_ICON: Record<string, string> = { Facile: "🟢", Moyen: "🟠", Difficile: "🔴" };
const levelRank = (name: string) => (LEVELS.includes(name) ? LEVELS.indexOf(name) : LEVELS.length);
// « Cardio · SEPI 3 » → 3, pour trier et afficher « SEPI 3 » quand la matière est déjà choisie.
const sepiNum = (name: string) => Number(/SEPI\s*(\d+)/i.exec(name)?.[1] ?? 99);

// S'entraîner : on choisit la matière, l'origine des QCM, puis QCM simples ou dossiers progressifs ;
// pour les QCM, le SEPI, la difficulté et la façon de faire la session. /libre?examen=1 arrive en mode examen chronométré.
type Stage = "ue" | "source" | "format" | "sepi" | "difficulty";
const STAGES: Stage[] = ["ue", "source", "format", "sepi", "difficulty"];

export function StudyPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const { hess } = useAccess();
  const hessLeft = progress ? Math.max(0, HESS_DAILY - answeredToday(progress.attempts)) : HESS_DAILY;
  const [params] = useSearchParams();
  // Retour d'un dossier : on retrouve la matière, l'origine et le format choisis avant (état de navigation).
  const back = (useLocation().state as { train?: Partial<Config> } | null)?.train;
  const [cfg, setCfg] = useState<Config>(() => (params.get("examen") ? { ...DEFAULTS, exam: true, timed: true } : { ...DEFAULTS, ...back }));
  // Étapes dévoilées une à une (06/12, demande de Lounis) : une étape n'apparaît qu'une fois la précédente choisie.
  // Retour d'un dossier : matière, origine et format sont déjà choisis.
  const [picked, setPicked] = useState<Record<Stage, boolean>>(() => ({
    ue: !!back?.ueId, source: !!back?.sourceId, format: !!back?.format, sepi: !!back?.sepiId, difficulty: !!back?.difficulty,
  }));
  const mode = cfg.exam ? "colle" : "libre";
  const [running, setRunning] = useState<Question[] | null>(null);
  const [runLabel, setRunLabel] = useState<string | undefined>(undefined);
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

  // « Reprendre » depuis l'accueil (/libre?reprendre=1) : la session gardée repart directement.
  const autoResume = params.get("reprendre") === "1";
  useEffect(() => {
    if (!autoResume || !saved || running) return;
    setCfg((c) => ({ ...c, exam: saved.exam, timed: saved.timed }));
    setResume({ slots: saved.slots, idx: saved.idx, startedAt: saved.startedAt });
    setRunning(saved.questions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoResume, saved]);

  const all = lib?.questions ?? [];
  const has = (q: Question, id: string) => id === "all" || q.tag_ids.includes(id);
  // Matières : UE ayant au moins un QCM (une UE vidée, comme les annales retirées après les partiels, n'apparaît pas).
  const ues = useMemo(() => lib?.tags.filter((t) => t.category === "UE" && all.some((q) => q.tag_ids.includes(t.id))) ?? [], [lib, all]);
  const sources = useMemo(() => (lib?.tags.filter((t) => t.category === "Source") ?? [])
    .sort((a, b) => sourceRank(a.name) - sourceRank(b.name)), [lib]);
  const levels = useMemo(() => (lib?.tags.filter((t) => t.category === "Difficulté") ?? [])
    .sort((a, b) => levelRank(a.name) - levelRank(b.name)), [lib]);

  const inUe = useMemo(() => all.filter((q) => has(q, cfg.ueId)), [all, cfg.ueId]);
  const inSource = useMemo(() => inUe.filter((q) => has(q, cfg.sourceId)), [inUe, cfg.sourceId]);
  // Les questions des dossiers progressifs se font en bloc : elles passent par « Dossiers ».
  const single = useMemo(() => inSource.filter((q) => !q.case_id), [inSource]);
  const dossiers = useMemo(() => {
    if (!lib) return [];
    const ids = new Set(inSource.filter((q) => q.case_id).map((q) => q.case_id!));
    return lib.cases.filter((f) => ids.has(f.id))
      .map((file) => ({ file, questions: caseQuestions(lib.questions, file.id) }))
      .filter((c) => c.questions.length > 0)
      .sort((a, b) => a.file.title.localeCompare(b.file.title, "fr", { numeric: true }));
  }, [lib, inSource]);

  // Annales (tags « Annales » : SQI par année, annales UNESS, partiels) qui ont des QCM isolés pour ces choix :
  // elles se font en bloc, dans l'ordre de l'annale, comme un sujet.
  const annales = useMemo(() => (lib?.tags.filter((t) => t.category === "Annales") ?? [])
    .map((tag) => ({
      tag,
      questions: single.filter((q) => q.tag_ids.includes(tag.id)).sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
      cases: new Set(inSource.filter((q) => q.case_id && q.tag_ids.includes(tag.id)).map((q) => q.case_id)).size,
    }))
    .filter((a) => a.questions.length > 0)
    .sort((a, b) => a.tag.name.localeCompare(b.tag.name, "fr", { numeric: true })), [lib, single, inSource]);
  const annale = annales.find((a) => a.tag.id === cfg.annaleId) ?? null;

  const sepis = useMemo(() => (lib?.tags.filter((t) => t.category === "SEPI" && single.some((q) => q.tag_ids.includes(t.id))) ?? [])
    .sort((a, b) => (cfg.ueId === "all" ? a.name.localeCompare(b.name, "fr", { numeric: true }) : sepiNum(a.name) - sepiNum(b.name))),
  [lib, single, cfg.ueId]);
  // SEPI qui n'existent qu'en dossiers progressifs (ex. SEPI présentiel 3 d'infectio : 3 dossiers, aucun QCM isolé) :
  // signalés à l'étape SEPI pour qu'ils ne semblent pas manquer (25/11, remarque de Lounis).
  const caseOnlySepis = useMemo(() => (lib?.tags.filter((t) => t.category === "SEPI" && !sepis.some((x) => x.id === t.id)) ?? [])
    .map((t) => ({ tag: t, cases: new Set(inSource.filter((q) => q.case_id && q.tag_ids.includes(t.id)).map((q) => q.case_id)).size }))
    .filter((x) => x.cases > 0)
    .sort((a, b) => sepiNum(a.tag.name) - sepiNum(b.tag.name)), [lib, sepis, inSource]);
  const inSepi = useMemo(() => single.filter((q) => has(q, cfg.sepiId)), [single, cfg.sepiId]);
  const inLevel = useMemo(() => inSepi.filter((q) => has(q, cfg.difficulty)), [inSepi, cfg.difficulty]);

  const pool = useMemo(() => {
    if (!progress) return [];
    return inLevel.filter((q) => {
      if (cfg.type !== "all" && q.type !== cfg.type) return false;
      const last = progress.lastByQuestion.get(q.id);
      if (cfg.seen === "new" && last) return false;
      if (cfg.seen === "failed" && (!last || last.score === 1)) return false;
      return true;
    });
  }, [inLevel, progress, cfg]);

  const countWith = (qs: Question[], id: string) => qs.filter((q) => q.tag_ids.includes(id)).length;

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.map((q) => q.id).join()}
        mode={mode} questions={running} tags={lib.tagById} timed={cfg.timed} label={runLabel}
        resumeKey={key} resume={resume ?? undefined}
        onExit={() => { setRunning(null); setRunLabel(undefined); setResume(null); setSavedTick((n) => n + 1); reload(); }}
      />
    );
  }

  const set = (p: Partial<Config>) => setCfg((c) => ({ ...c, ...p }));
  // Choisir une étape la valide et referme les suivantes (leur choix dépend de celle-ci).
  const pick = (stage: Stage, p: Partial<Config>) => {
    set(p);
    setPicked((x) => {
      const next = { ...x };
      STAGES.slice(STAGES.indexOf(stage) + 1).forEach((k) => { next[k] = false; });
      next[stage] = true;
      return next;
    });
  };
  const size = cfg.count ? Math.min(cfg.count, pool.length) : pool.length;
  const ueName = cfg.ueId === "all" ? null : lib.tagById.get(cfg.ueId)?.name ?? null;
  // « Cardio · SEPI 3 » → « SEPI 3 » ; un tag sans numéro (« Infectio · Poly des profs ») garde son nom après le « · ».
  const sepiLabel = (t: Tag) => (!ueName ? t.name : /SEPI\s*\d+/i.test(t.name) ? `SEPI ${sepiNum(t.name)}` : t.name.split(" · ").slice(1).join(" · ") || t.name);

  function start() {
    // Aléatoire (par défaut) : nouveau tirage à chaque session, les QCM jamais faits passent devant.
    const ordered = cfg.order === "random" ? unseenFirst(pool, (id) => progress!.lastByQuestion.has(id)) : pool;
    if (key) clearSession(key); // une nouvelle session remplace celle laissée en cours
    setResume(null);
    setRunLabel(undefined);
    setRunning(cfg.count ? ordered.slice(0, cfg.count) : ordered);
  }

  // Une annale se fait en entier, dans son ordre (les propositions restent mélangées, comme partout en QCM).
  function startAnnale() {
    if (!annale) return;
    if (key) clearSession(key);
    setResume(null);
    setRunLabel(annale.tag.name);
    setRunning(annale.questions);
  }

  function resumeSaved() {
    if (!saved) return;
    setCfg((c) => ({ ...c, exam: saved.exam, timed: saved.timed }));
    setResume({ slots: saved.slots, idx: saved.idx, startedAt: saved.startedAt });
    setRunning(saved.questions);
  }

  const sourceCount = (id: string) => {
    const qs = inUe.filter((q) => has(q, id));
    return qs.filter((q) => !q.case_id).length + new Set(qs.filter((q) => q.case_id).map((q) => q.case_id)).size;
  };
  // Étape absente (pas de SEPI, pas de difficulté) = déjà franchie.
  const sepiDone = picked.sepi || (sepis.length === 0 && caseOnlySepis.length === 0);
  const levelDone = sepiDone && (picked.difficulty || levels.length === 0);
  let step = 0;

  return (
    <>
      <TrainingHeader />
      {hess && (
        <section className="card hess-banner" data-hess-banner>
          <span className="hess-pill static">🔒 Mode Hess</span>{" "}
          <strong>{hessLeft} QCM d'annales {hessLeft > 1 ? "restants" : "restant"} aujourd'hui</strong>
          <span className="muted small"> · <Link to="/soutenir">Adhère pour tout débloquer (5 à 15 €)</Link></span>
        </section>
      )}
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

      <div className="train">
        <Step n={++step} title="Matière">
          <div className="subject-grid">
            {[{ id: "all", name: null as string | null, label: "Toutes", n: all.filter((q) => !q.case_id).length },
              ...ues.map((t) => ({ id: t.id, name: t.name as string | null, label: t.name, n: countWith(all.filter((q) => !q.case_id), t.id) }))]
              .map((u) => (
                <button type="button" key={u.id} className={"subject-tile" + (picked.ue && cfg.ueId === u.id ? " on" : "")} aria-pressed={picked.ue && cfg.ueId === u.id}
                  onClick={() => pick("ue", { ueId: u.id, sourceId: "all", sepiId: "all", difficulty: "all", annaleId: "" })}>
                  <SubjectIcon name={u.name} />
                  <span className="subject-name">{u.label}</span>
                  <span className="muted small">{u.n > 0 ? plural(u.n, "QCM") : plural(new Set(all.filter((q) => q.case_id && has(q, u.id)).map((q) => q.case_id)).size, "dossier")}</span>
                </button>
              ))}
          </div>
        </Step>

        {picked.ue && <Step n={++step} title="Origine">
          <div className="pick-row">
            <Pick on={picked.source && cfg.sourceId === "all"} icon="📚" label="Toutes" onClick={() => pick("source", { sourceId: "all", sepiId: "all", difficulty: "all", annaleId: "" })} />
            {sources.filter((t) => sourceCount(t.id) > 0 || cfg.sourceId === t.id).map((t) => {
              const info = sourceInfo(t.name);
              return <Pick key={t.id} on={picked.source && cfg.sourceId === t.id} icon={info.icon} label={info.label} hint={info.hint}
                onClick={() => pick("source", { sourceId: t.id, sepiId: "all", difficulty: "all", annaleId: "" })} />;
            })}
          </div>
        </Step>}

        {picked.ue && picked.source && <><Step n={++step} title="Format">
          <div className="pick-row">
            <Pick on={picked.format && cfg.format === "qcm"} icon="✅" label="QCM" hint={plural(single.length, "QCM isolé")} onClick={() => pick("format", { format: "qcm" })} />
            {annales.length > 0 && <Pick on={picked.format && cfg.format === "annales"} icon="📝" label="Annales par sujet" hint={plural(annales.length, "sujet")} onClick={() => pick("format", { format: "annales" })} />}
            <Pick on={picked.format && cfg.format === "dossiers"} icon="🩺" label="Dossiers progressifs" hint={plural(dossiers.length, "dossier")} onClick={() => pick("format", { format: "dossiers" })} />
          </div>
        </Step>

        {picked.format && (cfg.format === "annales" ? <>
          <Step n={++step} title="Annales">
            {annales.length === 0 ? <p className="muted">Aucune annale pour ces choix.</p> : (
              <div className="train-cases">
                {annales.map(({ tag, questions, cases }) => {
                  const last = questions.map((q) => progress.lastByQuestion.get(q.id));
                  const done = last.filter(Boolean).length;
                  const score = last.reduce((n, a) => n + (a?.score ?? 0), 0);
                  const on = cfg.annaleId === tag.id;
                  return (
                    <button type="button" key={tag.id} className={"train-case" + (on ? " on" : "")} aria-pressed={on}
                      onClick={() => set({ annaleId: on ? "" : tag.id })}>
                      <span className="train-case-name">{tag.name}</span>
                      <span className="muted small">
                        {plural(questions.length, "QCM")}{cases > 0 && ` · + ${plural(cases, "dossier")} dans « Dossiers progressifs »`} · {done === 0 ? "jamais fait" : done < questions.length ? `commencé (${done} / ${questions.length})` : `dernier score ${fmtScore(score)} / ${questions.length}`}
                      </span>
                      <span className="train-case-go" aria-hidden="true">{on ? "✓" : "›"}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Step>
          {annale && <>
            <Step n={++step} title="Ta session">
              <div className="settings">
                <div className="setting-label">Correction</div>
                <Chips value={cfg.exam ? 1 : 0} onChange={(v) => set({ exam: v === 1 })} options={[
                  [0, "Après chaque question"], [1, "Mode examen (à la fin)"]]} />
                <div className="setting-label">Chronomètre</div>
                <Chips value={cfg.timed ? 1 : 0} onChange={(v) => set({ timed: v === 1 })} options={[[1, "Oui"], [0, "Non"]]} />
              </div>
            </Step>
            <div className="actions start-bar">
              <button type="button" className="btn primary block start-btn chunky" onClick={startAnnale}>
                Commencer l'annale ({plural(annale.questions.length, "QCM")})
              </button>
            </div>
          </>}
        </> : cfg.format === "dossiers" ? (
          <Step n={++step} title="Dossiers">
            {dossiers.length === 0 ? <p className="muted">Aucun dossier progressif pour ces choix.</p> : (
              <div className="train-cases">
                {dossiers.map(({ file, questions }) => {
                  const last = questions.map((q) => progress.lastByQuestion.get(q.id));
                  const done = last.filter(Boolean).length;
                  const score = last.reduce((n, a) => n + (a?.score ?? 0), 0);
                  return (
                    <Link key={file.id} className="train-case" to={`/dossiers?dossier=${file.id}`}
                      state={{ train: { ueId: cfg.ueId, sourceId: cfg.sourceId, format: cfg.format } }}>
                      <span className="train-case-name">{file.title}</span>
                      <span className="muted small">
                        {plural(questions.length, "question")} · {done === 0 ? "jamais fait" : done < questions.length ? `commencé (${done} / ${questions.length})` : `dernier score ${fmtScore(score)} / ${questions.length}`}
                      </span>
                      <span className="train-case-go" aria-hidden="true">›</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </Step>
        ) : <>
          {(sepis.length > 0 || caseOnlySepis.length > 0) && (
            <Step n={++step} title="SEPI">
              <div className="chips">
                {[["all", "Tous", single.length] as const, ...sepis.map((t) => [t.id, sepiLabel(t), countWith(single, t.id)] as const)].map(([id, name, n]) => (
                  <button type="button" key={id} className={"chip" + (picked.sepi && cfg.sepiId === id ? " on" : "")} aria-pressed={picked.sepi && cfg.sepiId === id}
                    onClick={() => pick("sepi", { sepiId: id, difficulty: "all" })}>
                    {name} <span className="muted small">· {n}</span>
                  </button>
                ))}
              </div>
              {caseOnlySepis.length > 0 && (
                <p className="muted small case-only-sepis">
                  En dossiers progressifs seulement : {caseOnlySepis.map((x) => `${sepiLabel(x.tag)} (${plural(x.cases, "dossier")})`).join(", ")}.{" "}
                  <button type="button" className="linklike" onClick={() => pick("format", { format: "dossiers" })}>Voir les dossiers ›</button>
                </p>
              )}
            </Step>
          )}

          {sepiDone && levels.length > 0 && (
            <Step n={++step} title="Difficulté">
              <div className="chips level-chips">
                {[["all", "Toutes", inSepi.length] as const,
                  ...levels.map((t) => [t.id, `${LEVEL_ICON[t.name] ?? ""} ${t.name}`.trim(), countWith(inSepi, t.id)] as const)]
                  .filter(([id, , n]) => n > 0 || id === cfg.difficulty || id === "all")
                  .map(([id, name, n]) => (
                    <button type="button" key={id} className={"chip" + (picked.difficulty && cfg.difficulty === id ? " on" : "")}
                      aria-pressed={picked.difficulty && cfg.difficulty === id} onClick={() => pick("difficulty", { difficulty: id })}>
                      {name} <span className="muted small">· {n}</span>
                    </button>
                  ))}
              </div>
            </Step>
          )}

          {levelDone && <><Step n={++step} title="Ta session">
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
            <details className="more-options">
              <summary>Plus d'options</summary>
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
            </details>
          </Step>

          <div className="actions start-bar">
            <button type="button" className="btn primary block start-btn chunky" disabled={!size} onClick={start}>
              {size ? `Commencer (${plural(size, "QCM")})` : "Aucun QCM avec ces filtres"}
            </button>
          </div></>}
        </>)}</>}
      </div>
    </>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  // Une étape qui vient d'apparaître glisse dans l'écran (utile sur téléphone, où elle serait sous le pli).
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (n > 1) ref.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="train-step" ref={ref}>
      <h3><span className="step">{n}</span> {title}</h3>
      {children}
    </section>
  );
}

// Choix à une seule réponse (origine, format) : icône, nom et précision.
function Pick({ on, icon, label, hint, onClick }: { on: boolean; icon: string; label: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" className={"pick" + (on ? " on" : "")} aria-pressed={on} onClick={onClick}>
      <span className="pick-icon" aria-hidden="true">{icon}</span>
      <span className="pick-text"><span className="pick-label">{label}</span>{hint && <span className="muted small">{hint}</span>}</span>
    </button>
  );
}
