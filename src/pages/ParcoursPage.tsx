import { useState } from "react";
import { LearningPath } from "../components/LearningPath";
import { ErrorBox, Spinner } from "../components/ui";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question } from "../types";

// Onglet « Parcours » (façon Duolingo) : l'UE en pastilles, les unités et leurs leçons de 10 QCM.
// Sorti de l'accueil le 15/11 (demande de Lounis) pour ne pas l'encombrer.
export function ParcoursPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  // Leçon en cours : 10 QCM d'une unité, en mode libre.
  const [lesson, setLesson] = useState<{ questions: Question[]; label: string } | null>(null);
  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;
  if (lesson) {
    return (
      <StudySession key={lesson.label} mode="libre" questions={lesson.questions} tags={lib.tagById} label={lesson.label}
        onExit={() => { setLesson(null); reload(); window.scrollTo(0, 0); }} />
    );
  }
  return (
    <>
      <h1 className="page-title">Parcours</h1>
      <LearningPath lib={lib} progress={progress} onStart={(questions, label) => { setLesson({ questions, label }); window.scrollTo(0, 0); }} />
    </>
  );
}
