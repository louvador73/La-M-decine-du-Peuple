// « 📄 Revoir dans le cours » (12/12, demande de Lounis) : panneau plein écran ouvert depuis la correction d'un QCM de dig
// ou de loco (par-dessus la session, qui reste en place). Cherche dans les fiches de cours la page qui traite du QCM
// (src/lib/sheetMatch.ts) et l'affiche, avec les pages voisines et les autres passages possibles. Chargé à la demande (pdf.js).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { getQuestionsByIds, listTags } from "../api/content";
import { listSheets, sheetUrl } from "../api/sheets";
import { HessLock } from "../components/Hess";
import { ErrorBox, Spinner } from "../components/ui";
import { candidateSheets, confident, questionText, rankPages, type PageHit, type PageText } from "../lib/sheetMatch";
import { loadSheetPdf, sheetPageTexts } from "../lib/sheetText";
import type { CourseSheet, Question } from "../types";

interface Found {
  question: Question;
  sheets: Map<string, CourseSheet>;
  hits: PageHit[];
  sure: boolean;
  reserved: number;
  tried: number;
}

export default function CourseLookup({ questionId, onClose }: { questionId: string; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    document.body.classList.add("cl-open");
    return () => { window.removeEventListener("keydown", esc); document.body.classList.remove("cl-open"); };
  }, [onClose]);
  return (
    <div className="cl-overlay" role="dialog" aria-modal="true" aria-label="Revoir dans le cours">
      <div className="cl-bar">
        <span className="cl-bar-title">📄 Revoir dans le cours</span>
        <button type="button" className="btn" onClick={onClose} data-testid="course-lookup-close">✕ Fermer</button>
      </div>
      <Lookup questionId={questionId} />
    </div>
  );
}

function Lookup({ questionId }: { questionId: string }) {
  const [found, setFound] = useState<Found | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const docs = useRef(new Map<string, PDFDocumentProxy>());
  const [view, setView] = useState<{ sheetId: string; page: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [qs, tagList, sheetList] = await Promise.all([getQuestionsByIds([questionId]), listTags(), listSheets()]);
        const question = qs[0];
        if (!question) throw new Error("QCM introuvable.");
        const tags = new Map(tagList.map((t) => [t.id, t]));
        const cands = candidateSheets(question, tags, sheetList);
        setProgress({ done: 0, total: cands.length });
        const pages: PageText[] = [];
        let reserved = 0, done = 0;
        // Les fiches sont lues deux par deux : assez rapide sans saturer un téléphone.
        const queue = [...cands];
        const worker = async () => {
          for (let c = queue.shift(); c && !cancelled; c = queue.shift()) {
            try {
              pages.push(...await sheetPageTexts(c.sheet));
            } catch (e) {
              if ((e as Error).message === "reservee") reserved++;
            }
            done++;
            if (!cancelled) setProgress({ done, total: cands.length });
          }
        };
        await Promise.all([worker(), worker()]);
        if (cancelled) return;
        const bonus = new Map(cands.filter((c) => c.titleScore >= 0.75).map((c) => [c.sheet.id, 1.15]));
        const hits = rankPages(questionText(question), pages, bonus);
        setFound({ question, sheets: new Map(sheetList.map((s) => [s.id, s])), hits, sure: confident(hits), reserved, tried: cands.length });
        if (hits[0]) setView({ sheetId: hits[0].sheetId, page: hits[0].page });
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => { cancelled = true; };
  }, [questionId]);

  // Autres passages : les meilleures pages suivantes, une seule par page.
  const others = useMemo(() => (found?.hits ?? []).slice(1, 5), [found]);

  if (error) return <div className="cl-body"><ErrorBox message={error} /></div>;
  if (!found) {
    return (
      <div className="cl-body">
        <Spinner label={progress && progress.total > 1
          ? `Je cherche le passage dans tes fiches… (${progress.done}/${progress.total})`
          : "Je cherche le passage dans tes fiches…"} />
      </div>
    );
  }
  if (!found.hits.length && found.tried > 0 && found.reserved === found.tried) return <div className="cl-body"><HessLock what="Les fiches de cours" /></div>;

  const sheet = view ? found.sheets.get(view.sheetId) : null;
  return (
    <div className="cl-body" data-testid="course-lookup">
      <p className="cl-stem">{found.question.stem}</p>

      {!found.hits.length ? (
        <section className="card">
          <p><strong>Je n'ai pas trouvé ce QCM dans les fiches de cours.</strong></p>
          <p className="muted">Il vient peut-être d'une annale ou d'une notion hors des fiches en ligne. Tu peux parcourir les fiches de la matière :</p>
          <Link className="btn" to="/fiches">Voir les fiches de cours</Link>
        </section>
      ) : view && sheet && (
        <>
          <div className="cl-where">
            <div>
              <strong>{sheet.title}</strong>
              <span className="muted"> · {sheet.chapter ? `${sheet.chapter} · ` : ""}page {view.page}</span>
            </div>
            {!found.sure && view.sheetId === found.hits[0].sheetId && view.page === found.hits[0].page &&
              <p className="cl-unsure" role="note">Passage le plus proche trouvé : vérifie aussi les autres passages plus bas.</p>}
          </div>
          <PdfPage sheet={sheet} page={view.page} docs={docs.current} onPage={(page) => setView({ ...view, page })} />
          {others.length > 0 && (
            <section className="cl-others">
              <h3>Autres passages possibles</h3>
              <div className="chips">
                {[found.hits[0], ...others].map((h) => {
                  const s = found.sheets.get(h.sheetId);
                  const on = h.sheetId === view.sheetId && h.page === view.page;
                  return (
                    <button key={`${h.sheetId}-${h.page}`} type="button" className={"chip" + (on ? " on" : "")}
                      onClick={(e) => { setView({ sheetId: h.sheetId, page: h.page }); e.currentTarget.closest(".cl-overlay")?.scrollTo({ top: 0, behavior: "smooth" }); }}>
                      {s && found.hits.some((x) => x.sheetId !== h.sheetId) ? `${shortTitle(s.title)} · ` : ""}p. {h.page}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          <OpenWhole sheet={sheet} page={view.page} />
        </>
      )}
      {found.reserved > 0 && found.reserved < found.tried && (
        <p className="muted cl-note">Certaines fiches sont réservées aux adhérents : <Link to="/soutenir">adhérer</Link> pour chercher dedans aussi.</p>
      )}
    </div>
  );
}

const shortTitle = (t: string) => t.replace(/\s*\(.*\)\s*$/, "").replace(/^Fiche récap · /, "Récap ");

function OpenWhole({ sheet, page }: { sheet: CourseSheet; page: number }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { sheetUrl(sheet).then(setUrl).catch(() => setUrl(null)); }, [sheet]);
  if (!url) return null;
  return <a className="btn cl-whole" href={`${url}#page=${page}`} target="_blank" rel="noreferrer">Ouvrir la fiche entière</a>;
}

// Une page du PDF, à la largeur de l'écran, avec page précédente / suivante.
function PdfPage({ sheet, page, docs, onPage }: { sheet: CourseSheet; page: number; docs: Map<string, PDFDocumentProxy>; onPage: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [state, setState] = useState<"loading" | "ok" | "reserved" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    (async () => {
      try {
        let doc = docs.get(sheet.id);
        if (!doc) {
          doc = await loadSheetPdf(sheet);
          docs.set(sheet.id, doc);
          sheetPageTexts(sheet, doc).catch(() => undefined); // garde le texte si ce n'était pas déjà fait
        }
        if (cancelled) return;
        setCount(doc.numPages);
        const p = await doc.getPage(Math.min(page, doc.numPages));
        const el = box.current!;
        const base = p.getViewport({ scale: 1 });
        const width = Math.min(el.parentElement?.clientWidth || 800, 1000);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = p.getViewport({ scale: (width / base.width) * dpr });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${viewport.width / dpr}px`;
        canvas.setAttribute("aria-label", `${sheet.title}, page ${page}`);
        await p.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
        if (cancelled) return;
        el.replaceChildren(canvas);
        setState("ok");
      } catch (e) {
        if (!cancelled) setState((e as Error).message === "reservee" ? "reserved" : "error");
      }
    })();
    return () => { cancelled = true; };
  }, [sheet, page, docs]);

  return (
    <section className="cl-page-wrap">
      {state === "reserved" && <HessLock what="Cette fiche" />}
      {state === "error" && <ErrorBox message="Impossible d'afficher la fiche." />}
      {state === "loading" && <Spinner label="Ouverture de la page…" />}
      <div ref={box} className="cl-page" data-page={page} hidden={state !== "ok"} />
      {state === "ok" && count > 1 && (
        <div className="cl-nav">
          <button type="button" className="btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>◀ Précédente</button>
          <span className="muted">{page} / {count}</span>
          <button type="button" className="btn" disabled={page >= count} onClick={() => onPage(page + 1)}>Suivante ▶</button>
        </div>
      )}
    </section>
  );
}
