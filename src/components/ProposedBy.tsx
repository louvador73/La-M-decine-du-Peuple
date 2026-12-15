import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { levelLabel, questionCredit, type Credit } from "../api/contrib";

// « ✍️ Proposée par <pseudo>, <année> » sous la correction d'une question proposée par un étudiant (15/12).
// Auteur anonyme : « Proposée par un étudiant ».
export function ProposedBy({ questionId }: { questionId: string }) {
  const [credit, setCredit] = useState<Credit | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    questionCredit(questionId).then((c) => alive && setCredit(c)).catch(() => alive && setCredit(null));
    return () => { alive = false; };
  }, [questionId]);
  if (credit === undefined) return null;
  return (
    <p className="proposed-by" data-testid="proposed-by">
      <span aria-hidden="true">✍️</span>{" "}
      {credit
        ? <>Proposée par <Link to={`/joueur/${credit.id}`}>{credit.name}</Link>{credit.level ? `, ${levelLabel(credit.level)}` : ""}</>
        : "Proposée par un étudiant"}
      {" · "}<Link to="/proposer">Propose la tienne</Link>
    </p>
  );
}
