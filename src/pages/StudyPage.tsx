import { useMemo, useState } from "react";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { TagFilter } from "../components/TagFilter";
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

  const pool = useMemo(() => {
    if (!lib || !progress) return [];
    return lib.questions.filter((q) => {
      if (cfg.bankId !== "all" && q.bank_id !== cfg.bankId) return false;
      if (cfg.tagIds.length && !q.tag_ids.some((t) => cfg.tagIds.includes(t))) return false;
      if (cfg.type !== "all" && q.type !== cfg.type) return false;
      const last = progress.lastByQuestion.get(q.id);
      if (cfg.seen === "new" && last) return false;
      if (cfg.seen === "failed" && (!last || last.score === 1)) return false;
      return true;
    });
  }, [lib, progress, cfg]);

  // Nombre de QCM disponibles par tag avec les autres filtres.
  const tagCounts = useMemo(() => {
    const m = new Map<string, number>();
    lib?.questions.forEach((q) => {
      if (cfg.bankId !== "all" && q.bank_id !== cfg.bankId) return;
      q.tag_ids.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1));
    });
    return m;
  }, [lib, cfg.bankId]);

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
      <h1 className="page-title">{mode === "libre" ? "Mode libre" : "Colle"}</h1>
      <p className="muted">{INTRO[mode]}</p>

      <section className="card">
        <h3>Banque</h3>
        <Chips value={cfg.bankId} onChange={(bankId) => set({ bankId })}
          options={[["all", "Toutes"], ...lib.banks.map((b) => [b.id, b.name] as [string, string])]} />

        <h3>Tags</h3>
        <TagFilter tags={lib.tags} selected={cfg.tagIds} onChange={(tagIds) => set({ tagIds })} counts={tagCounts} />

        <h3>Type de question</h3>
        <Chips value={cfg.type} onChange={(type) => set({ type })} options={[
          ["all", "Tous"], ["multiple", "Réponses multiples"], ["single", "Réponse unique"], ["qroc", "QROC"]]} />

        <h3>QCM</h3>
        <Chips value={cfg.seen} onChange={(seen) => set({ seen })} options={[
          ["all", "Tous"], ["new", "Jamais faits"], ["failed", "Ratés la dernière fois"]]} />

        <h3>Ordre</h3>
        <Chips value={cfg.order} onChange={(order) => set({ order })} options={[
          ["source", "Ordre des annales"], ["random", "Aléatoire"]]} />

        {mode === "colle" && (
          <>
            <h3>Nombre de QCM</h3>
            <Chips value={cfg.count} onChange={(count) => set({ count })} options={[
              [10, "10"], [20, "20"], [40, "40"], [0, "Tous"]]} />
            <h3>Chronomètre</h3>
            <Chips value={cfg.timed ? 1 : 0} onChange={(v) => set({ timed: v === 1 })} options={[[1, "Oui"], [0, "Non"]]} />
          </>
        )}

        <div className="actions">
          <button type="button" className="btn primary" disabled={!size} onClick={start}>
            {size ? `Commencer (${plural(size, "QCM")})` : "Aucun QCM avec ces filtres"}
          </button>
        </div>
      </section>
    </>
  );
}
