// Page « Prêt pour le partiel ? » (/pret) : maîtrise de chaque UE et de chacun de ses SEPI, du plus faible au plus fort,
// et sessions « point faible » de 20 QCM (ratés d'abord, puis jamais faits). ?ue=<id> met une UE en tête,
// ?travailler=<clé du SEPI> lance directement la session (bouton de l'accueil).
import { useEffect, useMemo, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { useAccess } from "../lib/access";
import { ExamCountdown, UeDetail } from "../components/Readiness";
import { ErrorBox, Spinner } from "../components/ui";
import { buildReadiness, p2Ue, weakSession, type ReadyPart, type UeReadiness } from "../lib/readiness";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question } from "../types";

export function ReadinessPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [params, setParams] = useSearchParams();
  const [session, setSession] = useState<{ questions: Question[]; label: string } | null>(null);
  // Réservé aux P2 (et à l'admin) : ce sont eux qui ont le prochain partiel.
  const { profile } = useAuth();
  const access = useAccess();

  const list = useMemo<UeReadiness[]>(() => (lib && progress
    ? buildReadiness(lib.questions, lib.tags, progress.attempts, progress.cards).filter(p2Ue) : []), [lib, progress]);

  function work(u: UeReadiness, p: ReadyPart) {
    if (!progress) return;
    const questions = weakSession(p, progress.attempts, progress.cards);
    if (questions.length) { setSession({ questions, label: `Point faible · ${u.ue.name} · ${p.title}` }); window.scrollTo(0, 0); }
  }

  // Bouton de l'accueil : ?ue=…&travailler=… lance la session dès que les données sont là.
  const ueParam = params.get("ue");
  const workParam = params.get("travailler");
  useEffect(() => {
    if (!workParam || !list.length || session) return;
    const u = list.find((x) => x.ue.id === ueParam);
    const p = u?.parts.find((x) => x.key === workParam);
    setParams(ueParam ? { ue: ueParam } : {}, { replace: true });
    if (u && p) work(u, p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workParam, ueParam, list.length]);

  if (access.loaded && access.info?.exempt !== "p2" && profile?.role !== "admin") return <Navigate to="/" replace />;
  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;
  if (session) {
    return (
      <StudySession key={session.label} mode="libre" questions={session.questions} tags={lib.tagById} label={session.label}
        onExit={() => { setSession(null); reload(); window.scrollTo(0, 0); }} />
    );
  }

  const ordered = ueParam ? [...list].sort((a, b) => Number(b.ue.id === ueParam) - Number(a.ue.id === ueParam)) : list;
  return (
    <>
      <h1 className="page-title">Prêt pour le partiel ?</h1>
      <p className="muted">
        Ta maîtrise de chaque matière : la note de ta dernière réponse à chaque QCM (un QCM jamais fait compte 0, un QCM ancré
        100 %). Chaque QCM fait monter la jauge. « Point faible » lance 20 QCM du SEPI le moins maîtrisé : ceux que tu as ratés
        d'abord, puis ceux que tu n'as jamais faits.
      </p>
      {(() => {
        const at = list.reduce<number | null>((m, u) => (u.examAt !== null && (m === null || u.examAt < m) ? u.examAt : m), null);
        return at !== null && <div className="card"><ExamCountdown at={at} ues={list.filter((u) => u.examAt === at).map((u) => u.ue.name)} /></div>;
      })()}
      {!list.length && <div className="card muted">Pas encore assez de QCM dans tes matières pour calculer une jauge.</div>}
      {ordered.map((u) => <UeDetail key={u.ue.id} u={u} onWork={(p) => work(u, p)} />)}
    </>
  );
}

