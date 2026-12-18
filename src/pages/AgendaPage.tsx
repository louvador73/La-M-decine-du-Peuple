import { useMemo, useState, type FormEvent } from "react";
import {
  addAgendaSession, deleteAgendaSession, listAgendaEvents, listAgendaSessions, updateAgendaSession,
  type AgendaEvent, type AgendaEventKind, type AgendaSession, type AgendaSessionKind, type NewSession,
} from "../api/agenda";
import { getMySettings, listPromos } from "../api/leaderboard";
import { useAuth } from "../auth/AuthProvider";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { seasonOf } from "../lib/game";
import { useAsync } from "../lib/useAsync";

// Agenda (17/12, demande de Lounis) : le planning de la fac de sa promo (cours, SEPI, partiels, vacances…, écrit par
// l'équipe) et ses propres sessions (révisions, travail autonome, activité perso), qu'on ajoute, coche et supprime.
// La fin de la saison du classement (promos.season_until) y apparaît aussi.

export const EVENT_KINDS: Record<AgendaEventKind | "saison", { label: string; icon: string }> = {
  cours: { label: "Cours", icon: "📚" },
  sepi: { label: "SEPI", icon: "🧑‍🏫" },
  td: { label: "TD / TP", icon: "✏️" },
  partiel: { label: "Partiel", icon: "📝" },
  examen: { label: "Examen", icon: "🎯" },
  vacances: { label: "Vacances", icon: "🌴" },
  stage: { label: "Stage", icon: "🏥" },
  autre: { label: "Autre", icon: "📌" },
  saison: { label: "Classement", icon: "🏁" },
};
export const SESSION_KINDS: Record<AgendaSessionKind, { label: string; icon: string }> = {
  revision: { label: "Révisions", icon: "🧠" },
  autonome: { label: "Travail autonome", icon: "💻" },
  perso: { label: "Perso", icon: "⭐" },
};

type FacItem = AgendaEvent | (Omit<AgendaEvent, "kind"> & { kind: "saison" });

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const hhmm = (t: string | null) => (t ? t.slice(0, 5).replace(":", " h ") : "");
const timeRange = (a: string | null, b: string | null) => (a ? (b ? `${hhmm(a)} – ${hhmm(b)}` : hhmm(a)) : "");
const longDay = (s: string) => parseDay(s).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const daysBetween = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);

// Un évènement couvre tous les jours de starts_on à ends_on inclus.
export const covers = (e: { starts_on: string; ends_on: string | null }, day: string) => e.starts_on <= day && (e.ends_on ?? e.starts_on) >= day;

// Grille du mois : semaines du lundi au dimanche, jours des mois voisins compris.
export function monthGrid(year: number, month: number): string[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
  const last = new Date(year, month + 1, 0);
  const cells = Math.ceil(((first.getDay() + 6) % 7 + last.getDate()) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => isoDay(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));
}

export function AgendaPage() {
  const { profile } = useAuth();
  const today = isoDay(new Date());
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState<"mois" | "liste">("mois");

  const setup = useAsync(async () => {
    const [promos, settings] = await Promise.all([listPromos(), getMySettings(profile!.id)]);
    const promo = promos.find((p) => p.id === settings.promo_id) ?? null;
    const events = promo ? await listAgendaEvents(promo.id) : [];
    return { promo, events };
  }, [profile?.id]);
  const sessions = useAsync(() => listAgendaSessions(), [profile?.id]);

  const fac: FacItem[] = useMemo(() => {
    const list: FacItem[] = [...(setup.data?.events ?? [])];
    const promo = setup.data?.promo;
    if (promo?.season_until) {
      // La saison se termine à season_until (exclu) : le dernier jour est la veille si c'est minuit pile.
      const end = new Date(new Date(promo.season_until).getTime() - 1);
      const day = isoDay(end);
      const n = promo.season ?? (promo.season_from ? seasonOf(new Date(promo.season_from)) : null);
      list.push({ id: "fin-saison", promo_id: promo.id, starts_on: day, ends_on: null, start_time: null, end_time: null,
        title: `Fin de la saison${n ? ` ${n}` : ""} du classement`, kind: "saison", note: "Le classement de la saison est figé : les 3 premiers de ta promo gagnent les lots." });
    }
    return list.sort((a, b) => a.starts_on.localeCompare(b.starts_on) || (a.start_time ?? "").localeCompare(b.start_time ?? ""));
  }, [setup.data]);

  if (setup.error || sessions.error) return <ErrorBox message={(setup.error || sessions.error)!} />;
  if (!setup.data || !sessions.data) return <Spinner />;
  const { promo } = setup.data;
  const mine = sessions.data;

  const facOn = (day: string) => fac.filter((e) => covers(e, day));
  const mineOn = (day: string) => mine.filter((s) => s.day === day).sort((a, b) => (a.start_time ?? "99").localeCompare(b.start_time ?? "99"));
  const nextExam = fac.find((e) => (e.kind === "partiel" || e.kind === "examen") && (e.ends_on ?? e.starts_on) >= today);
  const grid = monthGrid(cursor.y, cursor.m);
  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const move = (n: number) => setCursor(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const goToday = () => { const d = new Date(); setCursor({ y: d.getFullYear(), m: d.getMonth() }); setSelected(today); };

  return (
    <div className="agenda">
      <h1 className="page-title">Agenda</h1>
      <p className="muted small agenda-sub">
        {promo ? <>Le planning de la fac de <strong>{promo.name}</strong> et tes sessions de travail.</> : "Tes sessions de travail."}
      </p>

      {nextExam && (
        <section className="card agenda-next" data-testid="agenda-next-exam">
          <span className="agenda-next-icon">{EVENT_KINDS[nextExam.kind].icon}</span>
          <span>
            <strong>{nextExam.title}</strong>
            <span className="muted small"> · {longDay(nextExam.starts_on)}</span>
          </span>
          <span className="agenda-next-count">
            {nextExam.starts_on <= today ? "En cours" : daysBetween(today, nextExam.starts_on) === 1 ? "Demain" : `Dans ${plural(daysBetween(today, nextExam.starts_on), "jour")}`}
          </span>
        </section>
      )}

      {promo && fac.filter((e) => e.kind !== "saison").length === 0 && (
        <p className="muted small agenda-empty-fac" data-testid="agenda-no-planning">📅 Le planning de la fac de ta promo arrive bientôt. En attendant, ajoute tes propres sessions.</p>
      )}

      <div className="agenda-toolbar">
        <Chips value={view} onChange={setView} options={[["mois", "Mois"], ["liste", "À venir"]]} />
        {view === "mois" && (
          <div className="agenda-nav">
            <button type="button" className="btn" onClick={() => move(-1)} aria-label="Mois précédent">‹</button>
            <strong className="agenda-month">{monthLabel}</strong>
            <button type="button" className="btn" onClick={() => move(1)} aria-label="Mois suivant">›</button>
            <button type="button" className="btn" onClick={goToday}>Aujourd'hui</button>
          </div>
        )}
      </div>

      {view === "mois" ? (
        <>
          <div className="agenda-grid" data-testid="agenda-grid">
            {["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."].map((d) => <div key={d} className="agenda-dow">{d}</div>)}
            {grid.map((day) => {
              const items = [...facOn(day).map((e) => ({ key: e.id, cls: `k-${e.kind}`, text: e.title })),
                ...mineOn(day).map((s) => ({ key: s.id, cls: `mine${s.done ? " done" : ""}`, text: s.title }))];
              const out = parseDay(day).getMonth() !== cursor.m;
              return (
                <button key={day} type="button" data-day={day}
                  className={"agenda-cell" + (out ? " out" : "") + (day === today ? " today" : "") + (day === selected ? " selected" : "")}
                  onClick={() => setSelected(day)}>
                  <span className="agenda-num">{parseDay(day).getDate()}</span>
                  {items.slice(0, 3).map((it) => <span key={it.key} className={`agenda-pill ${it.cls}`}>{it.text}</span>)}
                  {items.length > 3 && <span className="agenda-more">+{items.length - 3}</span>}
                </button>
              );
            })}
          </div>
          <Legend />
          <DayPanel day={selected} fac={facOn(selected)} mine={mineOn(selected)} onChange={sessions.reload} />
        </>
      ) : (
        <Upcoming today={today} fac={fac} mine={mine} onPick={(d) => { const x = parseDay(d); setCursor({ y: x.getFullYear(), m: x.getMonth() }); setSelected(d); setView("mois"); }} />
      )}
    </div>
  );
}

function Legend() {
  return (
    <div className="agenda-legend muted small">
      {(["cours", "sepi", "td", "partiel", "vacances", "stage"] as const).map((k) => (
        <span key={k}><i className={`agenda-dot k-${k}`} />{EVENT_KINDS[k].label}</span>
      ))}
      <span><i className="agenda-dot mine" />Mes sessions</span>
    </div>
  );
}

function DayPanel({ day, fac, mine, onChange }: { day: string; fac: FacItem[]; mine: AgendaSession[]; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await fn(); onChange(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <section className="card agenda-day" data-testid="agenda-day">
      <h2 className="agenda-day-title">{longDay(day)}</h2>
      {error && <ErrorBox message={error} />}
      {fac.length === 0 && mine.length === 0 && <p className="muted small">Rien de prévu ce jour-là.</p>}
      {fac.length > 0 && (
        <ul className="agenda-list">
          {fac.map((e) => (
            <li key={e.id} className={`agenda-item k-${e.kind}`}>
              <span className="agenda-item-icon">{EVENT_KINDS[e.kind].icon}</span>
              <span className="agenda-item-main">
                <strong>{e.title}</strong>
                <span className="muted small">
                  {EVENT_KINDS[e.kind].label}{timeRange(e.start_time, e.end_time) && ` · ${timeRange(e.start_time, e.end_time)}`}
                  {e.ends_on && e.ends_on !== e.starts_on && ` · du ${parseDay(e.starts_on).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} au ${parseDay(e.ends_on).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`}
                </span>
                {e.note && <span className="small">{e.note}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {mine.length > 0 && (
        <ul className="agenda-list" data-testid="agenda-mine">
          {mine.map((s) => (
            <li key={s.id} className={"agenda-item mine" + (s.done ? " done" : "")}>
              <input type="checkbox" checked={s.done} disabled={busy} aria-label="Fait"
                onChange={() => run(() => updateAgendaSession(s.id, { done: !s.done }))} />
              <span className="agenda-item-main">
                <strong>{SESSION_KINDS[s.kind].icon} {s.title}</strong>
                <span className="muted small">{SESSION_KINDS[s.kind].label}{timeRange(s.start_time, s.end_time) && ` · ${timeRange(s.start_time, s.end_time)}`}</span>
                {s.note && <span className="small">{s.note}</span>}
              </span>
              <button type="button" className="btn agenda-del" disabled={busy} aria-label="Supprimer"
                onClick={() => confirm(`Supprimer « ${s.title} » ?`) && run(() => deleteAgendaSession(s.id))}>🗑️</button>
            </li>
          ))}
        </ul>
      )}
      <SessionForm day={day} busy={busy} onAdd={(s) => run(() => addAgendaSession(s))} />
    </section>
  );
}

function SessionForm({ day, busy, onAdd }: { day: string; busy: boolean; onAdd: (s: NewSession[]) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<AgendaSessionKind>("revision");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("");
  const [repeat, setRepeat] = useState(1);
  if (!open) return <button type="button" className="btn primary agenda-add" onClick={() => setOpen(true)}>+ Ajouter une session</button>;
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const base = parseDay(day);
    // « Répéter » : la même session chaque semaine, le même jour (pratique pour un créneau de travail régulier).
    onAdd(Array.from({ length: repeat }, (_, i) => ({
      day: isoDay(new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7 * i)),
      title: title.trim(), kind, start_time: start || null, end_time: end || null, note: note.trim() || null,
    })));
    setTitle(""); setNote(""); setStart(""); setEnd(""); setRepeat(1); setOpen(false);
  }
  return (
    <form className="agenda-form" onSubmit={submit} data-testid="agenda-form">
      <div className="agenda-kinds">
        {(Object.keys(SESSION_KINDS) as AgendaSessionKind[]).map((k) => (
          <button key={k} type="button" className={"chip" + (kind === k ? " on" : "")} onClick={() => setKind(k)}>
            {SESSION_KINDS[k].icon} {SESSION_KINDS[k].label}
          </button>
        ))}
      </div>
      <input className="input" placeholder="Ex. : Réviser le SEPI 3 de neuro" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      <div className="agenda-times">
        <label>De <input className="input" type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>à <input className="input" type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <label>Répéter
          <select className="input" value={repeat} onChange={(e) => setRepeat(Number(e.target.value))}>
            <option value={1}>Une fois</option>
            {[2, 4, 8].map((n) => <option key={n} value={n}>{n} semaines</option>)}
          </select>
        </label>
      </div>
      <textarea className="input" placeholder="Note (facultatif)" maxLength={500} rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="agenda-form-actions">
        <button type="button" className="btn" onClick={() => setOpen(false)}>Annuler</button>
        <button type="submit" className="btn primary" disabled={busy || !title.trim()}>Ajouter</button>
      </div>
    </form>
  );
}

function Upcoming({ today, fac, mine, onPick }: { today: string; fac: FacItem[]; mine: AgendaSession[]; onPick: (day: string) => void }) {
  const items = [
    ...fac.filter((e) => (e.ends_on ?? e.starts_on) >= today).map((e) => ({ day: e.starts_on < today ? today : e.starts_on, key: e.id,
      icon: EVENT_KINDS[e.kind].icon, title: e.title, sub: EVENT_KINDS[e.kind].label + (timeRange(e.start_time, e.end_time) ? ` · ${timeRange(e.start_time, e.end_time)}` : ""), cls: `k-${e.kind}` })),
    ...mine.filter((s) => s.day >= today).map((s) => ({ day: s.day, key: s.id, icon: SESSION_KINDS[s.kind].icon, title: s.title,
      sub: SESSION_KINDS[s.kind].label + (timeRange(s.start_time, s.end_time) ? ` · ${timeRange(s.start_time, s.end_time)}` : ""), cls: "mine" + (s.done ? " done" : "") })),
  ].sort((a, b) => a.day.localeCompare(b.day)).slice(0, 60);
  if (items.length === 0) return <Empty>Rien de prévu pour l'instant.</Empty>;
  const days = [...new Set(items.map((i) => i.day))];
  return (
    <div className="agenda-upcoming" data-testid="agenda-upcoming">
      {days.map((d) => (
        <section key={d} className="card agenda-day">
          <button type="button" className="agenda-day-title linklike" onClick={() => onPick(d)}>
            {d === today ? "Aujourd'hui" : longDay(d)}
          </button>
          <ul className="agenda-list">
            {items.filter((i) => i.day === d).map((i) => (
              <li key={i.key} className={`agenda-item ${i.cls}`}>
                <span className="agenda-item-icon">{i.icon}</span>
                <span className="agenda-item-main"><strong>{i.title}</strong><span className="muted small">{i.sub}</span></span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
