import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { listQuestions, listTags } from "../api/content";
import { duelLink, joinDuel, myDuels, submitDuel, DUEL_LOSS_XP, DUEL_SIZE, DUEL_WIN_XP, type Duel } from "../api/social";
import { ErrorBox, Spinner } from "../components/ui";
import { clock, fmtScore } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { StudySession } from "../study/StudySession";

const inUe = (ue: string | null) => (ue ? `en ${ue}` : "toutes matières confondues");

// Un duel : /duel/<code>. Ouvrir le lien d'un défi ouvert en fait relever le défi (et rend amis avec le lanceur).
export function DuelPlayPage() {
  const { code = "" } = useParams();
  const [playing, setPlaying] = useState(false);
  const state = useAsync(async () => {
    const joined = await joinDuel(code);
    const [duels, questions, tags] = await Promise.all([myDuels(), listQuestions(), listTags()]);
    const duel = duels.find((d) => d.id === joined.id)!;
    const byId = new Map(questions.map((q) => [q.id, q]));
    return { duel, questions: joined.question_ids.map((id) => byId.get(id)).filter((q) => q !== undefined), tags: new Map(tags.map((t) => [t.id, t])) };
  }, [code]);

  if (state.error) return <><ErrorBox message={state.error} /><p><Link to="/duels">Retour aux duels</Link></p></>;
  if (!state.data) return <Spinner />;
  const { duel, questions, tags } = state.data;

  if (playing) {
    return (
      <StudySession
        mode="colle" questions={questions} tags={tags} timed label="Duel"
        onFinish={(score, ms) => submitDuel(duel.id, score, Math.round(ms / 1000))}
        onExit={() => { setPlaying(false); state.reload(); }}
      />
    );
  }

  if (duel.my_score === null) {
    return (
      <section className="card duel-intro">
        <div className="duel-vs" aria-hidden="true">⚔️</div>
        <h1>{duel.other_name && !duel.i_am_challenger ? <>{duel.other_name} te défie !</> : "Ton duel"}</h1>
        <p className="muted">
          {questions.length} QCM {inUe(duel.ue_name)}, en mode examen chronométré : correction à la fin.
          Le meilleur total gagne <strong className="ink">+{DUEL_WIN_XP} XP</strong> ; à égalité, le plus rapide l'emporte. Le perdant prend quand même +{DUEL_LOSS_XP} XP.
          {duel.i_am_challenger && !duel.other_id && " Une fois ton score posé, tu enverras le lien à qui tu veux."}
        </p>
        {duel.expired ? <div className="alert bad">Ce duel a expiré (7 jours sans être joué).</div>
          : <button type="button" className="btn primary block duel-go" disabled={questions.length < DUEL_SIZE} onClick={() => setPlaying(true)}>C'est parti !</button>}
        <p className="center"><Link to="/duels">Retour aux duels</Link></p>
      </section>
    );
  }

  return <DuelResult duel={duel} />;
}

function DuelResult({ duel }: { duel: Duel }) {
  const mine = <>{fmtScore(duel.my_score!)} / {DUEL_SIZE}{duel.my_seconds ? ` en ${clock(duel.my_seconds * 1000)}` : ""}</>;
  return (
    <section className={`card duel-result${duel.finished ? (duel.won ? " won" : duel.tie ? "" : " lost") : ""}`}>
      {duel.finished ? (
        <>
          <div className="duel-vs" aria-hidden="true">{duel.tie ? "🤝" : duel.won ? "🏆" : "💪"}</div>
          <h1>{duel.tie ? "Égalité parfaite !" : duel.won ? `Tu as battu ${duel.other_name} !` : `${duel.other_name} l'emporte`}</h1>
          <p className="duel-scores">
            <span>Toi : <strong>{mine}</strong></span>
            <span>{duel.other_name} : <strong>{fmtScore(duel.other_score!)} / {DUEL_SIZE}{duel.other_seconds ? ` en ${clock(duel.other_seconds * 1000)}` : ""}</strong></span>
          </p>
          <p className="muted">{duel.tie ? "+10 XP chacun." : duel.won ? `+${DUEL_WIN_XP} XP pour toi.` : `+${DUEL_LOSS_XP} XP pour avoir participé. Prends ta revanche : lance-lui un nouveau duel !`}</p>
        </>
      ) : (
        <>
          <div className="duel-vs" aria-hidden="true">⏳</div>
          <h1>Score posé : {mine}</h1>
          {duel.other_id
            ? <p className="muted">Au tour de <strong className="ink">{duel.other_name}</strong>. Le résultat s'affichera dans Communauté → Duels.</p>
            : <><p className="muted">Envoie le lien à un ami : le premier qui relève le défi devient ton adversaire (et ton ami sur le site).</p><ShareDuel code={duel.code} /></>}
        </>
      )}
      <p className="center"><Link className="btn" to="/duels">Retour aux duels</Link></p>
    </section>
  );
}

// Partage du lien de défi : menu de partage du téléphone si possible, sinon copie.
export function ShareDuel({ code, compact }: { code: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const url = duelLink(code);
  async function share() {
    const text = "Je te défie en duel sur La Médecine du Peuple ⚔️ 10 QCM, le meilleur gagne !";
    try {
      if (navigator.share) { await navigator.share({ title: "Duel de QCM", text, url }); return; }
    } catch { /* partage annulé : on copie */ }
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { prompt("Copie ce lien :", url); }
  }
  return (
    <span className={compact ? "duel-share compact" : "duel-share"}>
      {!compact && <code className="duel-url">{url}</code>}
      <button type="button" className="btn small-btn primary" onClick={share}>{copied ? "Lien copié ✓" : "Envoyer le lien"}</button>
    </span>
  );
}
