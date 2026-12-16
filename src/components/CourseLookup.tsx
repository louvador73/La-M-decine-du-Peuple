// « 📄 Revoir dans le cours » (12/12, demande de Lounis) : page /cours/qcm/<id>, ouverte dans un nouvel onglet depuis la
// correction d'un QCM de dig ou de loco (16/12 ; avant, panneau par-dessus la session). Cherche dans les fiches de cours la page qui traite du QCM
// (src/lib/sheetMatch.ts) et l'affiche, avec les pages voisines et les autres passages possibles. Chargé à la demande (pdf.js).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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

// Page à part (16/12, demande de Lounis : des P2 trouvaient le panneau peu pratique) : /cours/qcm/<id>, ouverte dans un
// nouvel onglet depuis la correction, pour garder la session de QCM intacte dans le premier.
export default function CourseLookupPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  useEffect(() => { document.title = "Revoir dans le cours · La Médecine du Peuple"; }, []);
  const close = () => {
    window.close(); // ferme l'onglet ouvert depuis la correction ; sinon, retour à S'entraîner
    setTimeout(() => { if (!window.closed) navigate("/libre"); }, 150);
  };
  return (
    <div className="cl-pagewrap">
      <div className="cl-bar">
        <span className="cl-bar-title">📄 Revoir dans le cours</span>
        <button type="button" className="btn" onClick={close} data-testid="course-lookup-close">✕ Fermer</button>
      </div>
      {id ? <Lookup questionId={id} /> : null}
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
                      onClick={() => { setView({ sheetId: h.sheetId, page: h.page }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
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
// Si le dessin échoue (fiche lourde, mémoire du téléphone), on réessaie en plus basse résolution avec le PDF rouvert,
// puis on propose d'ouvrir la page dans le lecteur PDF du navigateur.
function PdfPage({ sheet, page, docs, onPage }: { sheet: CourseSheet; page: number; docs: Map<string, PDFDocumentProxy>; onPage: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [state, setState] = useState<"loading" | "ok" | "reserved" | "error">("loading");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    const draw = async (sharp: boolean) => {
      let doc = docs.get(sheet.id);
      if (!doc) {
        doc = await loadSheetPdf(sheet);
        if (cancelled) { doc.destroy().catch(() => undefined); return; }
        // Une seule fiche gardée ouverte à la fois : les autres sont refermées pour libérer la mémoire.
        for (const [id, d] of docs) if (id !== sheet.id) { d.destroy().catch(() => undefined); docs.delete(id); }
        docs.set(sheet.id, doc);
        sheetPageTexts(sheet, doc).catch(() => undefined); // garde le texte si ce n'était pas déjà fait
      }
      setCount(doc.numPages);
      const p = await doc.getPage(Math.min(page, doc.numPages));
      const el = box.current;
      if (!el || cancelled) return;
      const base = p.getViewport({ scale: 1 });
      const width = Math.min(el.parentElement?.clientWidth || 800, 1000);
      const dpr = sharp ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      // Garde le canevas sous ~8 millions de pixels (limite des navigateurs mobiles).
      let scale = (width / base.width) * dpr;
      const px = base.width * base.height * scale * scale;
      if (px > 8e6) scale *= Math.sqrt(8e6 / px);
      const viewport = p.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${width}px`;
      canvas.setAttribute("aria-label", `${sheet.title}, page ${page}`);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canevas indisponible");
      await p.render({ canvas, canvasContext: ctx, viewport }).promise;
      p.cleanup();
      if (cancelled) return;
      el.replaceChildren(canvas);
      setState("ok");
    };
    (async () => {
      try {
        await draw(true);
      } catch (e) {
        if (cancelled) return;
        if ((e as Error).message === "reservee") { setState("reserved"); return; }
        console.error("Revoir dans le cours : 1er essai", sheet.file_path, page, e);
        // 2e essai : PDF rouvert, résolution normale.
        const old = docs.get(sheet.id);
        docs.delete(sheet.id);
        old?.destroy().catch(() => undefined);
        try {
          await draw(false);
        } catch (e2) {
          if (cancelled) return;
          console.error("Revoir dans le cours : 2e essai", sheet.file_path, page, e2);
          setDetail((e2 as Error).message || String(e2));
          setState((e2 as Error).message === "reservee" ? "reserved" : "error");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [sheet, page, docs]);

  return (
    <section className="cl-page-wrap">
      {state === "reserved" && <HessLock what="Cette fiche" />}
      {state === "error" && <PageFallback sheet={sheet} page={page} detail={detail} />}
      {state === "loading" && <Spinner label="Ouverture de la page…" />}
      <div ref={box} className="cl-page" data-page={page} hidden={state !== "ok"} />
      {(state === "ok" || state === "error") && count > 1 && (
        <div className="cl-nav">
          <button type="button" className="btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>◀ Précédente</button>
          <span className="muted">{page} / {count}</span>
          <button type="button" className="btn" disabled={page >= count} onClick={() => onPage(page + 1)}>Suivante ▶</button>
        </div>
      )}
    </section>
  );
}

// La page n'a pas pu être dessinée ici : on l'ouvre directement dans le lecteur PDF du navigateur, à la bonne page.
function PageFallback({ sheet, page, detail }: { sheet: CourseSheet; page: number; detail: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { sheetUrl(sheet).then(setUrl).catch(() => setUrl(null)); }, [sheet]);
  return (
    <div className="cl-fallback" data-testid="course-lookup-fallback">
      <p><strong>Cette page ne s'affiche pas ici</strong>, mais tu peux la lire directement dans le PDF.</p>
      {url && <a className="btn primary" href={`${url}#page=${page}`} target="_blank" rel="noreferrer">📄 Ouvrir la page {page} du PDF</a>}
      {detail && <p className="muted cl-detail">Détail : {detail}</p>}
    </div>
  );
}
