import { Link } from "react-router-dom";
import { MAX_FREEZES, type StreakStatus } from "../api/streak";
import { plural } from "../lib/format";

const DAY_LETTERS = ["D", "L", "M", "M", "J", "V", "S"];
const STATE_LABEL = { done: "fait", frozen: "sauvé par un gel", missed: "manqué", today: "à faire aujourd'hui" };

// Série façon Duolingo sur l'accueil : la flamme, les 7 derniers jours et les gels en stock.
export function StreakCard({ s }: { s: StreakStatus }) {
  const hint = s.today_done
    ? "Série prolongée aujourd'hui ✓ Reviens demain !"
    : s.streak
      ? `Réponds à 1 QCM aujourd'hui pour passer à ${plural(s.streak + 1, "jour")} 🔥`
      : "Réponds à 1 QCM pour lancer ta série 🔥";
  return (
    <section className={`card streak-card${s.today_done ? " lit" : ""}`} aria-label="Ma série">
      <div className="streak-flame" aria-hidden="true">🔥</div>
      <div className="streak-main">
        <div className="streak-count"><strong>{s.streak}</strong> {s.streak > 1 ? "jours de série" : "jour de série"}</div>
        <div className="muted small">{hint}</div>
        <ol className="streak-week">
          {s.days.map((d) => {
            const date = new Date(d.day + "T12:00:00");
            return (
              <li key={d.day} className={`streak-day ${d.state}`} title={`${date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} : ${STATE_LABEL[d.state]}`}>
                <span className="streak-dot">{d.state === "done" ? "🔥" : d.state === "frozen" ? "🧊" : ""}</span>
                <span className="streak-letter">{DAY_LETTERS[date.getDay()]}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="streak-side">
        <Link to="/boutique?onglet=gels" className="streak-freezes" title="Un gel protège ta série si tu rates un jour">
          🧊 {s.freezes}/{MAX_FREEZES} {s.freezes === 1 ? "gel" : "gels"}
        </Link>
        <span className="muted small">Record : {plural(s.best, "jour")}</span>
      </div>
    </section>
  );
}

// Pastille de série sur l'accueil (façon Duolingo) : la flamme et le nombre de jours, le détail s'ouvre au clic.
export function StreakChip({ s, open, onToggle }: { s: StreakStatus; open: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={"home-chip streak-chip" + (s.today_done ? " lit" : "") + (open ? " on" : "")}
      aria-expanded={open} onClick={onToggle}
      title={s.today_done ? "Série prolongée aujourd'hui" : "Réponds à 1 QCM aujourd'hui pour garder ta série"}>
      <span className="streak-chip-flame" aria-hidden="true">🔥</span>
      <strong>{s.streak}</strong>
      <span className="sr-only">{s.streak > 1 ? "jours de série" : "jour de série"}</span>
    </button>
  );
}
