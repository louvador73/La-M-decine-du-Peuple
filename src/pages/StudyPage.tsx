import { useMemo, useState } from "react";
import { TrainingHeader } from "../components/TrainingHeader";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { FOLDER_ICON, TagFolders } from "../components/TagFolders";
import { plural } from "../lib/format";
import { shuffle } from "../lib/shuffle";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question, QuestionType } from "../types";

type Seen = "all" | "new" | "failed";
type Order = "source" | "random";

interface Config {
  bankId: string;
  tagIds: string[];
  type: QuestionType | "all";
  seen: Seen;
  order: Order;
  count: number; // 0 = tous
  timed: boolean;
}

const DEFAULTS: Record<"libre" | "colle", Config> = {
  libre: { bankId: "all", tagIds: [], type: "all", seen: "all", order: "source", count: 0, timed: false },
  colle: { bankId: "all", tagIds: [], type: "all", seen: "all", order: "random", count: 20, timed: true },
};

const INTRO = {
  libre: "Fais défiler les QCM à ton rythme, avec la correction après chaque question. Les QCM ratés partent en ancrage.",
  colle: "Une série de QCM sans correction avant la fin, comme en conditions réelles. Les QCM ratés partent en ancrage.",
};

export function StudyPage({ mode }: { mode: "libre" | "colle" }) {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [cfg, setCfg] = useState<Config>(DEFAULTS[mode]);
  const [running, setRunning] = useState<Question[] | null>(null);

  // Les questions des dossiers progressifs se font en bloc, dans l'onglet Dossiers.
  const single = useMemo(() => lib?.questions.filter((q) => !q.case_id) ?? [], [lib]);

  const pool = useMemo(() => {
    if (!lib || !progress) return [];
    return single.filter((q) => {
      if (cfg.bankId !== "all" && q.bank_id !== cfg.bankId) return false;
      if (cfg.tagIds.length && !q.tag_ids.some((t) => cfg.tagIds.includes(t))) return false;
      if (cfg.type !== "all" && q.type !== cfg.type) return false;
      const last = progress.lastByQuestion.get(q.id);
      if (cfg.seen === "new" && last) return false;
      if (cfg.seen === "failed" && (!last || last.score === 1)) return false;
      return true;
    });
  }, [lib, single, progress, cfg]);

  // Nombre de QCM par banque, pour les dossiers de banques.
  const bankCounts = useMemo(() => {
    const m = new Map<string, number>();
    single.forEach((q) => { if (q.bank_id) m.set(q.bank_id, (m.get(q.bank_id) ?? 0) + 1); });
    return m;
  }, [single]);

  // Nombre de QCM disponibles par tag avec les autres filtres.
  const tagCounts = useMemo(() => {
    const m = new Map<string, number>();
    single.forEach((q) => {
      if (cfg.bankId !== "all" && q.bank_id !== cfg.bankId) return;
      q.tag_ids.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1));
    });
    return m;
  }, [single, cfg.bankId]);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.map((q) => q.id).join()}
        mode={mode} questions={running} tags={lib.tagById} timed={cfg.timed}
        onExit={() => { setRunning(null); reload(); }}
      />
    );
  }

  const set = (p: Partial<Config>) => setCfg((c) => ({ ...c, ...p }));
  const size = cfg.count ? Math.min(cfg.count, pool.length) : pool.length;

  function start() {
    const ordered = cfg.order === "random" ? shuffle(pool) : pool;
    setRunning(cfg.count ? ordered.slice(0, cfg.count) : ordered);
  }

  return (
    <>
      <TrainingHeader />
      <p className="muted">{INTRO[mode]}</p>

      <section className="card">
        <h3><span className="step">1</span> Banque</h3>
        <div className="folders">
          {[["all", "Toutes les banques", single.length] as const,
            ...lib.banks.map((b) => [b.id, b.name, bankCounts.get(b.id) ?? 0] as const)].map(([id, name, n]) => (
            <button type="button" key={id} className={"folder bank-tile" + (cfg.bankId === id ? " on" : "")}
              aria-pressed={cfg.bankId === id} onClick={() => set({ bankId: id })}>
              {FOLDER_ICON}
              <span className="folder-name">{name}</span>
              <span className="muted small">{plural(n, "QCM")}</span>
            </button>
          ))}
        </div>

        <h3><span className="step">2</span> Tags <span className="muted small">(facultatif)</span></h3>
        <TagFolders tags={lib.tags} selected={cfg.tagIds} onChange={(tagIds) => set({ tagIds })} counts={tagCounts} />

        <h3><span className="step">3</span> Réglages</h3>
        <div className="settings">
        <div className="setting-label">Type de question</div>
        <Chips value={cfg.type} onChange={(type) => set({ type })} options={[
          ["all", "Tous"], ["multiple", "Réponses multiples"], ["single", "Réponse unique"], ["qroc", "QROC"]]} />

        <div className="setting-label">QCM</div>
        <Chips value={cfg.seen} onChange={(seen) => set({ seen })} options={[
          ["all", "Tous"], ["new", "Jamais faits"], ["failed", "Ratés la dernière fois"]]} />

        <div className="setting-label">Ordre</div>
        <Chips value={cfg.order} onChange={(order) => set({ order })} options={[
          ["source", "Ordre des annales"], ["random", "Aléatoire"]]} />

        {mode === "colle" && (
          <>
            <div className="setting-label">Nombre de QCM</div>
            <Chips value={cfg.count} onChange={(count) => set({ count })} options={[
              [10, "10"], [20, "20"], [40, "40"], [0, "Tous"]]} />
            <div className="setting-label">Chronomètre</div>
            <Chips value={cfg.timed ? 1 : 0} onChange={(v) => set({ timed: v === 1 })} options={[[1, "Oui"], [0, "Non"]]} />
          </>
        )}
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
