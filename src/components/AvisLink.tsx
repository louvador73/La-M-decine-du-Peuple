import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { REPLIES_SEEN_EVENT, unreadReplies } from "../api/feedback";
import { useAuth } from "../auth/AuthProvider";

// Bouton « 💬 Avis » de l'en-tête, avec une pastille quand l'équipe a répondu à un retour pas encore lu.
export function AvisLink() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    const load = () => unreadReplies(profile.id).then((n) => alive && setUnread(n)).catch(() => undefined);
    load();
    window.addEventListener(REPLIES_SEEN_EVENT, load);
    return () => { alive = false; window.removeEventListener(REPLIES_SEEN_EVENT, load); };
  }, [profile, pathname]);

  const label = unread > 0 ? `Donner mon avis (${unread} nouvelle${unread > 1 ? "s" : ""} réponse${unread > 1 ? "s" : ""})` : "Donner mon avis";
  return (
    <NavLink to="/retours" className="support-link avis-link" title={label} aria-label={label}>
      💬<span className="support-text"> Avis</span>
      {unread > 0 && <span className="avis-dot" aria-hidden="true">{unread}</span>}
    </NavLink>
  );
}
