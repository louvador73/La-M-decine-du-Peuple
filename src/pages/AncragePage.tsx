import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addToAncrage, removeAllAncrage, removeFromAncrage, removeManyFromAncrage } from "../api/progress";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural, whenLabel } from "../lib/format";
import { shuffleTies } from "../lib/shuffle";
import { ANCHOR_STREAK, isDue, startOfDay } from "../lib/srs";
import { useLibrary, useProgress, type Library, type Progress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import { TrainingHeader } from "../components/TrainingHeader";
import type { Card, Question, Tag } from "../types";

// Filtre de l'ancrage (25/11, demande de Lounis) : par défaut toutes les cartes ; on peut réviser seulement une matière
// (tag UE), puis seulement un SEPI de cette matière. « autres » = QCM de la matière sans tag SEPI.
const ALL = "all";
const OTHERS = "autres";
const shortName = (t: Tag) => { const i = t.name.indexOf(" · "); return i >= 0 ? t.name.slice(i + 3) : t.name; };
const byName = (a: Tag, b: Tag) => a.name.localeCompare(b.name, "fr", { numeric: true, sensitivity: "base" });

// Ordre d'une session : les plus en retard d'abord (par jour de révision), mais les QCM d'un même jour
// sont mélangés à chaque lancement pour qu'on ne retienne pas leur enchaînement.
const byDueDay = (a: Card, b: Card) => startOfDay(Date.parse(a.due)) - startOfDay(Date.parse(b.due));
// Les plus ratés d'abord ; à nombre d'erreurs et jour égaux, ordre aléatoire.
const byLapsesThenDay = (a: Card, b: Card) => b.lapses - a.lapses || byDueDay(a, b);

function dueQuestions(lib: Library, progress: Progress, now: number): Question[] {
  const qById = new Map(lib.questions.map((q) => [q.id, q]));
  const due = progress.cards.filter((c) => qById.has(c.question_id) && isDue({ state: c.state, due: Date.parse(c.due) }, now));
  return shuffleTies(due, byDueDay).map((c) => qById.get(c.question_id)!);
}

export function AncragePage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [params, setParams] = useSearchParams();
  const [running, setRunning] = useState<Question[] | null>(null);
  const [tab, setTab] = useState<"ancrage" | "ancre">("ancrage");
  const [busy, setBusy] = useState<string | null>(null);
  const [ueId, setUeId] = useState<string>(ALL);
  const [sepiId, setSepiId] = useState<string>(ALL);

  // Lien « Lancer l'ancrage » depuis l'accueil : démarre directement la session.
  useEffect(() => {
    if (!lib || !progress || !params.get("start")) return;
    setParams({}, { replace: true });
    const due = dueQuestions(lib, progress, Date.now());
    if (due.length) setRunning(due);
  }, [lib, progress, params, setParams]);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  const now = Date.now();
  const qById = new Map(lib.questions.map((q) => [q.id, q]));
  const allCards = progress.cards.filter((c) => qById.has(c.question_id));
  const tagsOf = (c: Card) => (qById.get(c.question_id)!.tag_ids.map((id) => lib.tagById.get(id)).filter(Boolean) as Tag[]);
  const ueOf = (c: Card) => tagsOf(c).find((t) => t.category === "UE")?.id ?? null;
  const sepiOf = (c: Card) => tagsOf(c).find((t) => t.category === "SEPI")?.id ?? OTHERS;
  const isDueCard = (c: Card) => c.state === "ancrage" && isDue({ state: c.state, due: Date.parse(c.due) }, now);
  // Matières et SEPI proposés : seulement ceux qui ont des QCM en ancrage (avec le nombre à revoir aujourd'hui).
  const pending = allCards.filter((c) => c.state === "ancrage");
  const ues = [...new Set(pending.map(ueOf).filter(Boolean) as string[])].map((id) => lib.tagById.get(id)!).sort(byName);
  const ue = ues.find((t) => t.id === ueId) ?? null;
  const inUe = ue ? pending.filter((c) => ueOf(c) === ue.id) : [];
  const sepis = [...new Set(inUe.map(sepiOf))]
    .map((id) => (id === OTHERS ? { id, label: "Autres" } : { id, label: shortName(lib.tagById.get(id)!) }))
    .sort((a, b) => (a.id === OTHERS ? 1 : b.id === OTHERS ? -1 : a.label.localeCompare(b.label, "fr", { numeric: true })));
  const sepi = ue && sepis.some((x) => x.id === sepiId) ? sepiId : ALL;
  const keep = (c: Card) => !ue || (ueOf(c) === ue.id && (sepi === ALL || sepiOf(c) === sepi));
  const dueIn = (cs: Card[]) => cs.filter(isDueCard).length;
  const cards = allCards.filter(keep);
  const inAncrage = cards.filter((c) => c.state === "ancrage").sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  const due = inAncrage.filter((c) => isDue({ state: c.state, due: Date.parse(c.due) }, now));
  const anchored = cards.filter((c) => c.state === "ancre");
  // Les cartes sont triées/mélangées au clic (`toQuestions`), donc un nouveau tirage à chaque lancement.
  const toQuestions = (cs: Card[], cmp: (a: Card, b: Card) => number = byDueDay) =>
    shuffleTies(cs, cmp).map((c) => qById.get(c.question_id)!);
  // Révision en avance : les QCM en ancrage les plus souvent ratés (20 au plus, ex aequo tirés au hasard).
  const reviewAhead = () => setRunning(shuffleTies(inAncrage, byLapsesThenDay).slice(0, 20).map((c) => qById.get(c.question_id)!));

  if (running) {
    return (
      <StudySession key={running.map((q) => q.id).join()} mode="ancrage" questions={running} tags={lib.tagById} caseById={lib.caseById}
        onExit={() => { setRunning(null); reload(); }} />
    );
  }

  async function act(id: string, fn: () => Promise<void>) {
    setBusy(id);
    try { await fn(); reload(); } finally { setBusy(null); }
  }

  const list = tab === "ancrage" ? inAncrage : anchored;

  return (
    <>
      <TrainingHeader />

      {ues.length > 1 && (
        <section className="card anchor-filter" data-testid="anchor-filter">
          <div className="eyebrow">Réviser</div>
          <div className="chips">
            <button type="button" className={"chip" + (!ue ? " on" : "")} aria-pressed={!ue} onClick={() => { setUeId(ALL); setSepiId(ALL); }}>
              Toutes les matières <span className="muted small">· {dueIn(pending)}</span>
            </button>
            {ues.map((t) => (
              <button type="button" key={t.id} className={"chip" + (ue?.id === t.id ? " on" : "")} aria-pressed={ue?.id === t.id}
                onClick={() => { setUeId(t.id); setSepiId(ALL); }}>
                {t.name} <span className="muted small">· {dueIn(pending.filter((c) => ueOf(c) === t.id))}</span>
              </button>
            ))}
          </div>
          {ue && sepis.length > 1 && (
            <div className="chips anchor-sepis">
              <button type="button" className={"chip" + (sepi === ALL ? " on" : "")} aria-pressed={sepi === ALL} onClick={() => setSepiId(ALL)}>
                Tous les SEPI <span className="muted small">· {dueIn(inUe)}</span>
              </button>
              {sepis.map((x) => (
                <button type="button" key={x.id} className={"chip" + (sepi === x.id ? " on" : "")} aria-pressed={sepi === x.id} onClick={() => setSepiId(x.id)}>
                  {x.label} <span className="muted small">· {dueIn(inUe.filter((c) => sepiOf(c) === x.id))}</span>
                </button>
              ))}
            </div>
          )}
          <p className="muted small anchor-filter-note">Le nombre après chaque nom = QCM à revoir aujourd'hui.</p>
          {ue && inAncrage.length > 0 && (
            <button type="button" className="btn danger anchor-clear" data-testid="anchor-clear" disabled={busy === "tout"}
              onClick={() => {
                const what = `${ue.name}${sepi !== ALL ? ` · ${sepis.find((x) => x.id === sepi)?.label}` : ""}`;
                if (!window.confirm(`Retirer de l'ancrage les ${plural(inAncrage.length, "QCM")} de « ${what} » ?\n\nIls ne te seront plus proposés en révision. Les QCM ancrés et tes statistiques ne changent pas.`)) return;
                void act("tout", () => removeManyFromAncrage(inAncrage.map((c) => c.question_id)));
              }}>
              🗑️ Retirer de l'ancrage les {plural(inAncrage.length, "QCM")} de {ue.name}{sepi !== ALL ? ` · ${sepis.find((x) => x.id === sepi)?.label}` : ""}
            </button>
          )}
        </section>
      )}

      {/* Tout retirer d'un coup (02/12, demande de Lounis), quand aucune matière n'est choisie dans le filtre. */}
      {!ue && inAncrage.length > 0 && (
        <div className="anchor-clear-all">
          <button type="button" className="btn danger anchor-clear" data-testid="anchor-clear-all" disabled={busy === "tout"}
            onClick={() => {
              if (!window.confirm(`Retirer de l'ancrage tes ${plural(inAncrage.length, "QCM")} en ancrage, toutes matières confondues ?\n\nIls ne te seront plus proposés en révision (un QCM raté plus tard y reviendra). Les QCM ancrés, ton XP et tes statistiques ne changent pas.`)) return;
              void act("tout", removeAllAncrage);
            }}>
            🗑️ Retirer tout mon ancrage ({plural(inAncrage.length, "QCM")})
          </button>
        </div>
      )}

      <section className="card hero">
        <div>
          <div className="eyebrow">À revoir aujourd'hui{ue ? ` · ${ue.name}${sepi !== ALL ? ` · ${sepis.find((x) => x.id === sepi)?.label}` : ""}` : ""}</div>
          <div className="big">{due.length}</div>
          <div className="muted">sur {plural(inAncrage.length, "QCM")} en ancrage · {anchored.length} ancrés</div>
        </div>
        <div className="hero-actions">
          {due.length > 0 && <button type="button" className="btn primary" onClick={() => setRunning(toQuestions(due))}>Réviser maintenant</button>}
          {!due.length && inAncrage.length > 0 && (
            <button type="button" className="btn" onClick={reviewAhead}>
              Réviser en avance les plus ratés
            </button>
          )}
        </div>
      </section>

      <details className="card how">
        <summary>Comment fonctionne l'ancrage ?</summary>
        <p className="muted small">
          Un QCM raté, ou réussi en hésitant, entre en ancrage. Raté → tu le revois le lendemain. Une seule discordance → l'intervalle
          augmente un peu. Sans faute → l'intervalle s'allonge nettement. Le calcul utilise FSRS, l'algorithme d'Anki. Après{" "}
          {ANCHOR_STREAK} réussites sans faute d'affilée, sur {ANCHOR_STREAK} jours différents (en ancrage, en QCM ou en mode examen),
          le QCM est ancré : il sort de la liste.
        </p>
      </details>

      <section className="card">
        <Chips value={tab} onChange={setTab} options={[["ancrage", `En ancrage (${inAncrage.length})`], ["ancre", `Ancrés (${anchored.length})`]]} />
        {list.length === 0 ? (
          <Empty>{tab === "ancrage"
            ? "Aucun QCM en ancrage. Les QCM ratés (corrigés un par un ou en mode examen) arriveront ici."
            : "Aucun QCM ancré pour l'instant."}</Empty>
        ) : (
          <ul className="qlist">
            {list.map((c) => {
              const q = qById.get(c.question_id)!;
              const dueNow = isDue({ state: c.state, due: Date.parse(c.due) }, now);
              return (
                <li key={c.question_id}>
                  <button type="button" className="qlink" onClick={() => setRunning([q])}>
                    <span className="muted small">{q.source}{q.position ? ` · Q${q.position}` : ""}</span> {q.stem}
                  </button>
                  <span className="qx">
                    {tab === "ancrage" ? (
                      <>
                        <span className={"when" + (dueNow ? " due" : "")}>{whenLabel(Date.parse(c.due))}</span>
                        <button type="button" className="link" disabled={busy === c.question_id}
                          onClick={() => act(c.question_id, () => removeFromAncrage(c.question_id))}>Retirer</button>
                      </>
                    ) : (
                      <button type="button" className="link" disabled={busy === c.question_id}
                        onClick={() => act(c.question_id, () => addToAncrage([c.question_id]))}>Remettre en ancrage</button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
