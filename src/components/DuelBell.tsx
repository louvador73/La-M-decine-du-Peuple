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

  // Défis et demandes d'ami : toutes les 3 minutes tant que l'onglet est visible, et au changement de page
  // au plus une fois toutes les 2 minutes (25/11, base saturée ; avant : 1 min et 30 s). Avant (jusqu'au 25/11), chaque changement de page relançait my_duels et
  // my_friends : 42 000 appels de chaque par jour, une bonne part de la charge de la base.
  const lastLoad = useRef(0);
  const loadDuels = useRef<() => void>(() => undefined);
  useEffect(() => {
    let alive = true;
    loadDuels.current = () => {
      if (document.visibilityState === "hidden") return;
      lastLoad.current = Date.now();
      Promise.all([myDuels(), myFriends()]).then(([d, f]) => {
        if (!alive) return;
        setDuels(d);
        setRequests(f.filter((p) => p.status === "reçue"));
      }).catch(() => undefined);
    };
    loadDuels.current();
    const timer = setInterval(() => loadDuels.current(), 600000); // mode allégé (25/11) : toutes les 10 min
    const onVisible = () => { if (document.visibilityState === "visible" && Date.now() - lastLoad.current > 600000) loadDuels.current(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  useEffect(() => {
    if (Date.now() - lastLoad.current > 600000) loadDuels.current();
  }, [pathname]);

  // Adversaires qui m'attendent : toutes les 20 s (10 s jusqu'au 25/11), seulement s'il existe un duel où un adversaire peut m'attendre
  // (adversaire connu, pas fini, pas expiré, je n'ai pas joué). Sans duel en cours, aucune requête :
  // avant, tous les inscrits interrogeaient duel_waiting toutes les 10 s (120 000 appels par jour).
  // Mode allégé (25/11) : seulement sur les pages des duels (/duels, /duel/…).
  const canWait = pathname.startsWith("/duel") && duels.some((d) => d.other_id && d.my_score === null && !d.finished && !d.expired);
  useEffect(() => {
    if (!canWait) { setWaiting([]); return; }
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
    const timer = setInterval(load, 20000);
    return () => { alive = false; clearInterval(timer); };
  }, [canWait, pathname, toast]);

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
        onClick={() => { if (!open && Date.now() - lastLoad.current > 10000) loadDuels.current(); setOpen(!open); }}>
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
