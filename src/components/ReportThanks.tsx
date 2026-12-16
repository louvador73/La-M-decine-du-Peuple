// « Ta correction a été prise en compte, merci ! » : carte de l'accueil quand un QCM que j'ai signalé a été corrigé.
import { useState } from "react";
import { Link } from "react-router-dom";
import { markThanksSeen, myReports, thanksSeenAt, type MyReport } from "../api/reports";
import { useSiteName } from "../lib/filiere";
import { useAsync } from "../lib/useAsync";

export function ReportThanks({ userId }: { userId: string }) {
  const site = useSiteName();
  const [seen] = useState(() => thanksSeenAt(userId));
  const [closed, setClosed] = useState(false);
  const data = useAsync(() => myReports(), [userId]);
  const fresh = (data.data ?? []).filter((r) => r.status === "corrige" && r.resolved_at && Date.parse(r.resolved_at) > seen);
  // Nouveau compte sur cet appareil : on ne remercie que pour les corrections des 14 derniers jours.
  const list = seen ? fresh : fresh.filter((r) => Date.now() - Date.parse(r.resolved_at!) < 14 * 86400e3);
  if (closed || !list.length) return null;
  const coins = list.reduce((n, r) => n + (r.coins ?? 0), 0);
  function close() {
    markThanksSeen(userId, Math.max(...list.map((r: MyReport) => Date.parse(r.resolved_at!))));
    setClosed(true);
  }
  return (
    <section className="card welcome-pack report-thanks" data-testid="report-thanks">
      <span className="report-thanks-icon" aria-hidden="true">🙏</span>
      <div className="welcome-text">
        <strong>Ta correction a été prise en compte, merci !</strong>
        <span className="muted small">
          {list.length > 1 ? `${list.length} QCM que tu as signalés ont été corrigés` : "Le QCM que tu as signalé a été corrigé"}
          {list.length === 1 && list[0].ue ? ` (${list[0].ue})` : ""} : grâce à toi, toute ta promo révise sur une question juste.
          {coins > 0 && <> <strong className="ink">+{coins} pièces 🪙</strong></>}
        </span>
        <span className="muted small">— {site}</span>
      </div>
      <div className="welcome-actions">
        <Link className="btn" to="/retours#signalements" onClick={close}>Mes signalements</Link>
        <button type="button" className="link" onClick={close}>Fermer</button>
      </div>
    </section>
  );
}
