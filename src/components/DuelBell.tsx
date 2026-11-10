import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { duelWaiting, myDuels, myFriends, type Duel, type Player, type WaitingDuel } from "../api/social";
import { plural } from "../lib/format";

const inUe = (ue: string | null) => (ue ? `en ${ue}` : "toutes matières");

// Notifications des duels, en haut à droite de toutes les pages : défis à relever, demandes d'ami,
// et surtout « X t'attend en ce moment » (salle d'attente du duel en direct), annoncé aussi par un bandeau.
export function DuelBell() {
  const { pathname } = useLocation();
  const [duels, setDuels] = useState<Duel[]>([]);
  const [requests, setRequests] = useState<Player[]>([]);
  const [waiting, setWaiting] = useState<WaitingDuel[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<WaitingDuel | null>(null);
  const announced = useRef(new Set<string>());
  const box = useRef<HTMLDivElement>(null);

  // Défis et demandes d'ami : à chaque changement de page et toutes les minutes.
  useEffect(() => {
    let alive = true;
    const load = () => Promise.all([myDuels(), myFriends()]).then(([d, f]) => {
      if (!alive) return;
      setDuels(d);
      setRequests(f.filter((p) => p.status === "reçue"));
    }).catch(() => undefined);
    load();
    const timer = setInterval(load, 60000);
    return () => { alive = false; clearInterval(timer); };
  }, [pathname]);

  // Adversaires qui m'attendent : toutes les 10 s, tant que l'onglet est visible.
  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.visibilityState === "hidden") return;
      duelWaiting().then((w) => {
        if (!alive) return;
        setWaiting(w);
        const fresh = w.find((x) => !announced.current.has(x.code) && !pathname.startsWith(`/duel/${x.code}`));
        if (fresh) { announced.current.add(fresh.code); setToast(fresh); }
        if (toast && !w.some((x) => x.code === toast.code)) setToast(null);
      }).catch(() => undefined);
    };
    load();
    const timer = setInterval(load, 10000);
    return () => { alive = false; clearInterval(timer); };
  }, [pathname, toast]);

  // Fermer le menu en cliquant ailleurs.
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  const waitingCodes = new Set(waiting.map((w) => w.code));
  const challenges = duels.filter((d) => !d.i_am_challenger && d.my_score === null && !d.expired && !d.finished && !waitingCodes.has(d.code));
  const count = waiting.length + challenges.length + requests.length;

  return (
    <div className="duel-bell" ref={box}>
      <button type="button" className={count ? "bell-btn on" : "bell-btn"} aria-expanded={open}
        aria-label={count ? `Duels : ${plural(count, "notification")}` : "Duels : aucune notification"}
        onClick={() => setOpen(!open)}>
        <span aria-hidden="true">⚔️</span>
        {count > 0 && <span className="bell-count">{count}</span>}
      </button>
      {open && (
        <div className="bell-menu" role="dialog" aria-label="Notifications des duels">
          <div className="bell-title">Duels</div>
          {!count && <p className="muted small">Aucun défi en attente. <Link to="/duels" onClick={() => setOpen(false)}>Défier un ami</Link></p>}
          {waiting.map((w) => (
            <Link key={w.code} className="bell-item live" to={`/duel/${w.code}`} onClick={() => setOpen(false)}>
              <span className="live-dot" aria-hidden="true" /> <span><strong>{w.other_name}</strong> t'attend maintenant ({inUe(w.ue_name)})</span>
            </Link>
          ))}
          {challenges.map((d) => (
            <Link key={d.id} className="bell-item" to={`/duel/${d.code}`} onClick={() => setOpen(false)}>
              ⚔️ <span><strong>{d.other_name}</strong> te défie {inUe(d.ue_name)}</span>
            </Link>
          ))}
          {requests.map((p) => (
            <Link key={p.id} className="bell-item" to="/duels" onClick={() => setOpen(false)}>
              👋 <span><strong>{p.name}</strong> veut être ton ami</span>
            </Link>
          ))}
        </div>
      )}
      {toast && (
        <div className="bell-toast" role="alert">
          <span className="live-dot" aria-hidden="true" />
          <span><strong>{toast.other_name}</strong> t'attend pour un duel {inUe(toast.ue_name)} !</span>
          <Link className="btn small-btn primary" to={`/duel/${toast.code}`} onClick={() => setToast(null)}>Rejoindre</Link>
          <button type="button" className="link" aria-label="Fermer" onClick={() => setToast(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
