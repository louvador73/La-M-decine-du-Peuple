import { useCallback, useEffect, useRef, useState } from "react";
import type { Question, Tag } from "../types";
import { Link, useParams } from "react-router-dom";
import { listQuestions, listTags } from "../api/content";
import { duelLink, duelLive, duelReady, joinDuel, myDuels, submitDuel, DUEL_LOSS_XP, DUEL_SIZE, DUEL_WIN_XP, type Duel, type DuelLobby } from "../api/social";
import { ErrorBox, Spinner } from "../components/ui";
import { clock, fmtScore } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { StudySession } from "../study/StudySession";

const inUe = (ue: string | null) => (ue ? `en ${ue}` : "toutes matières confondues");

// Un duel : /duel/<code>. Ouvrir le lien d'un défi ouvert en fait relever le défi (et rend amis avec le lanceur).
export function DuelPlayPage() {
  const { code = "" } = useParams();
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState(false); // lancé par le compte à rebours commun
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
    const exit = () => { setPlaying(false); setLive(false); state.reload(); };
    if (live) return <LiveDuel duel={duel} questions={questions} tags={tags} onExit={exit} />;
    return (
      <StudySession
        mode="colle" questions={questions} tags={tags} timed label="Duel"
        onFinish={(score, ms) => submitDuel(duel.id, score, Math.round(ms / 1000))}
        onExit={exit}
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
          : duel.other_id
            ? <Lobby duel={duel} disabled={questions.length < DUEL_SIZE} onStart={(sync) => { setLive(sync); setPlaying(true); }} />
            : <button type="button" className="btn primary block duel-go" disabled={questions.length < DUEL_SIZE} onClick={() => setPlaying(true)}>C'est parti !</button>}
        <p className="center"><Link to="/duels">Retour aux duels</Link></p>
      </section>
    );
  }

  return <DuelResult duel={duel} />;
}

// Salle d'attente : chacun se déclare prêt ; dès que les deux le sont, le serveur fixe une heure de départ
// commune (+ 5 s) et le compte à rebours, calé sur l'heure du serveur, lance le duel en même temps pour les deux.
// On peut aussi jouer sans attendre : l'adversaire jouera plus tard, comme avant.
function Lobby({ duel, disabled, onStart }: { duel: Duel; disabled: boolean; onStart: (sync: boolean) => void }) {
  const [ready, setReady] = useState(false);
  const [lobby, setLobby] = useState<DuelLobby | null>(null);
  const [offset, setOffset] = useState(0); // heure du serveur − heure du navigateur
  const [left, setLeft] = useState<number | null>(null);
  const started = useRef(false);
  const readyRef = useRef(false);

  // Interroge la salle toutes les 2 s (et redit « prêt » tant qu'on attend) ; en quittant la page, on n'est plus prêt.
  const poll = useRef<() => void>(() => undefined);
  useEffect(() => {
    let alive = true;
    poll.current = () => {
      const t0 = Date.now();
      duelReady(duel.id, readyRef.current).then((l) => {
        if (!alive) return;
        setOffset(Date.parse(l.now) - (t0 + Date.now()) / 2);
        setLobby(l);
      }).catch(() => undefined);
    };
    poll.current();
    const timer = setInterval(() => poll.current(), 2000);
    return () => {
      alive = false;
      clearInterval(timer);
      if (readyRef.current && !started.current) duelReady(duel.id, false).catch(() => undefined);
    };
  }, [duel.id]);
  const toggle = () => { readyRef.current = !ready; setReady(!ready); poll.current(); };

  // Compte à rebours jusqu'au départ commun.
  useEffect(() => {
    if (!ready || !lobby?.start_at) { setLeft(null); return; }
    const target = Date.parse(lobby.start_at) - offset;
    const tick = () => {
      const ms = target - Date.now();
      if (ms <= 0) {
        if (!started.current) { started.current = true; onStart(true); }
        return;
      }
      setLeft(Math.ceil(ms / 1000));
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [ready, lobby?.start_at, offset, onStart]);

  const name = lobby?.other_name ?? duel.other_name ?? "Ton adversaire";
  if (lobby?.other_played) {
    return (
      <>
        <p className="duel-lobby-note">{name} a déjà joué : à toi de faire mieux !</p>
        <button type="button" className="btn primary block duel-go" disabled={disabled} onClick={() => onStart(false)}>C'est parti !</button>
      </>
    );
  }
  return (
    <div className="duel-lobby">
      <div className="lobby-players">
        <div className={ready ? "lobby-player on" : "lobby-player"}><strong>Toi</strong><span>{ready ? "Prêt ✓" : "Pas encore prêt"}</span></div>
        <span className="lobby-vs" aria-hidden="true">VS</span>
        <div className={lobby?.other_ready ? "lobby-player on" : "lobby-player"} data-other-ready={lobby?.other_ready ? "1" : "0"}>
          <strong>{name}</strong><span>{lobby?.other_ready ? "Prêt ✓" : "En attente…"}</span>
        </div>
      </div>
      {left !== null
        ? <div className="duel-countdown" role="timer" aria-live="assertive"><span key={left}>{left}</span><small>Le duel commence pour vous deux…</small></div>
        : (
          <>
            <button type="button" className={ready ? "btn block duel-ready" : "btn primary block duel-ready chunky"} disabled={disabled}
              onClick={toggle}>{ready ? "Annuler" : "Je suis prêt ⚔️"}</button>
            <p className="muted small">
              {ready
                ? `Reste sur cette page : dès que ${name} est prêt, un compte à rebours vous lance en même temps.`
                : lobby?.other_ready ? `${name} t'attend ! Clique sur « Je suis prêt » pour lancer le compte à rebours.`
                : "Quand vous êtes prêts tous les deux, le duel démarre en même temps pour vous deux."}
            </p>
          </>
        )}
      {left === null && <button type="button" className="link duel-go" disabled={disabled} onClick={() => onStart(false)}>Jouer sans attendre (ton adversaire jouera plus tard)</button>}
    </div>
  );
}

// Duel en direct : l'avancée de l'adversaire s'affiche dans l'en-tête (mise à jour toutes les 2 s) ;
// dès qu'il a terminé, le duel s'arrête pour moi aussi et mes réponses partent telles quelles.
function LiveDuel({ duel, questions, tags, onExit }: {
  duel: Duel; questions: Question[]; tags: Map<string, Tag>; onExit: () => void;
}) {
  const progress = useRef(0);
  const done = useRef(false);
  const [other, setOther] = useState<{ n: number; finished: boolean }>({ n: 0, finished: false });
  const total = questions.length;
  useEffect(() => {
    let alive = true;
    const poll = () => {
      if (done.current) return;
      duelLive(duel.id, progress.current)
        .then((l) => { if (alive && !done.current) setOther({ n: l.other_progress, finished: l.other_finished }); })
        .catch(() => undefined);
    };
    poll();
    const timer = setInterval(poll, 2000);
    return () => { alive = false; clearInterval(timer); };
  }, [duel.id]);
  const onProgress = useCallback((n: number) => { progress.current = n; }, []);
  const name = duel.other_name ?? "Ton adversaire";
  return (
    <StudySession
      mode="colle" questions={questions} tags={tags} timed label="Duel"
      onProgress={onProgress}
      stopSignal={other.finished ? `${name} a terminé le duel : il s'arrête aussi pour toi. Tes réponses ont été envoyées (une question sans réponse compte 0).` : null}
      headExtra={
        <span className={other.finished ? "duel-rival done" : "duel-rival"} title={`Avancée de ${name}`} data-rival={other.n}>
          <span className="rival-name">{name}</span>
          <span className="rival-bar" aria-hidden="true"><span style={{ width: `${(100 * other.n) / total}%` }} /></span>
          <span className="rival-n">{other.finished ? "🏁" : `${other.n}/${total}`}</span>
        </span>
      }
      onFinish={async (score, ms) => {
        done.current = true;
        await duelLive(duel.id, progress.current).catch(() => undefined);
        await submitDuel(duel.id, score, Math.round(ms / 1000));
      }}
      onExit={onExit}
    />
  );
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
