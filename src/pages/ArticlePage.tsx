import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "pdfjs-dist/web/pdf_viewer.css";
import { privateFileUrl } from "../api/sheets";
import { addVocab, listVocab } from "../api/vocab";
import { ErrorBox, Spinner } from "../components/ui";
import { extractAbbreviations, findAbbrev, type Abbrev } from "../lib/abbrev";
import { glossary, glossaryPhrase, normalizeWord } from "../lib/glossary";
import { must, supabase } from "../lib/supabase";
import { AUTO_ADD_AFTER, autoAddEnabled, countLookup, setAutoAdd, translateWord, type Translation } from "../lib/translate";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

interface Popup {
  x: number; y: number; below: boolean;
  word: string; context: string;
  result: Translation | null; error: string | null;
  phrase: { phrase: string; fr: string } | null;
  count: number; saved: boolean; auto: boolean;
  abbr: Abbrev | null;
}

// Lecteur d'article de TD : le PDF affiché tel quel, et la traduction de chaque mot au survol
// (ou au toucher sur téléphone). Les mots peuvent être gardés dans « Mon vocabulaire » pour Anki.
export function ArticlePage() {
  const { caseId } = useParams();
  const [title, setTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState<Popup | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [auto, setAuto] = useState(autoAddEnabled());
  const pagesRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const current = useRef<string>("");
  // Abréviations définies dans l'article (« pulmonary fibrosis (PF) »), relevées page après page.
  const abbrevs = useRef<Record<string, string>>({});
  const savedRef = useRef(saved);
  savedRef.current = saved;
  const autoRef = useRef(auto);
  autoRef.current = auto;

  useEffect(() => {
    const close = () => setPopup(null);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, []);

  useEffect(() => {
    listVocab().then((l) => setSaved(new Set(l.map((w) => w.word)))).catch(() => {});
  }, []);

  // Chargement du dossier puis rendu du PDF : une toile (canvas) par page + calque de texte découpé en mots.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const file = must(await supabase.from("case_files").select("id, title, article_path").eq("id", caseId!).single()) as
          { title: string; article_path: string | null };
        if (!file.article_path) throw new Error("Pas d'article pour ce dossier.");
        setTitle(file.title);
        const url = await privateFileUrl(file.article_path);
        if (cancelled) return;
        setPdfUrl(url);
        const bytes = await fetch(url).then((r) => { if (!r.ok) throw new Error("Article introuvable"); return r.arrayBuffer(); });
        const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
        const box = pagesRef.current!;
        box.innerHTML = "";
        setLoading(false);
        const width = Math.min(box.clientWidth || 800, 900);
        for (let n = 1; n <= doc.numPages && !cancelled; n++) {
          const page = await doc.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: width / base.width });
          const wrap = document.createElement("div");
          wrap.className = "article-page";
          wrap.style.width = `${viewport.width}px`;
          wrap.style.height = `${viewport.height}px`;
          wrap.style.setProperty("--scale-factor", String(viewport.scale));
          wrap.style.setProperty("--user-unit", "1");
          wrap.style.setProperty("--total-scale-factor", String(viewport.scale));
          const canvas = document.createElement("canvas");
          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.floor(viewport.width * ratio);
          canvas.height = Math.floor(viewport.height * ratio);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          const text = document.createElement("div");
          text.className = "textLayer";
          wrap.append(canvas, text);
          box.append(wrap);
          await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport,
            transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined }).promise;
          await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: text, viewport }).render();
          splitWords(text);
          const found = extractAbbreviations(layerText(text));
          for (const [k, v] of Object.entries(found)) abbrevs.current[k] ??= v;
        }
      } catch (e) {
        if (!cancelled) { setError((e as Error).message); setLoading(false); }
      }
    })();
    return () => { cancelled = true; };
  }, [caseId]);

  async function show(el: HTMLElement) {
    // Mot coupé en fin de ligne (« presenta- / tion ») : on lit le mot entier, et on surligne ses deux morceaux.
    const parts = el.dataset.join ? [...pagesRef.current!.querySelectorAll<HTMLElement>(`span.w[data-join="${el.dataset.join}"]`)] : [el];
    const hyph = el.dataset.hyph;
    const raw = el.dataset.full ?? el.textContent ?? "";
    const abbr = findAbbrev(raw, abbrevs.current);
    const word = abbr ? raw.normalize("NFKC").replace(/^[^A-Za-z]+|[^A-Za-z0-9]+$/g, "") : normalizeWord(hyph && glossary(hyph) ? hyph : raw);
    if (word.length < 2) return;
    current.current = word;
    pagesRef.current!.querySelectorAll(".w.on").forEach((x) => x.classList.remove("on"));
    parts.forEach((x) => x.classList.add("on"));
    const r = el.getBoundingClientRect();
    const below = r.top < 170;
    const line = [...new Set(parts.map((x) => x.parentElement))].map((x) => x?.textContent ?? "").join(" ").replace(/[-\u00AD\u2010\u2011]\s+(?=[a-z])/g, "");
    const all = [...pagesRef.current!.querySelectorAll<HTMLElement>("span.w")];
    const next = all.slice(all.indexOf(parts[parts.length - 1]) + 1, all.indexOf(parts[parts.length - 1]) + 3).map((x) => x.textContent ?? "");
    const phrase = abbr ? null : glossaryPhrase([word, ...next]);
    const count = countLookup(word);
    const x = Math.min(Math.max(r.left + r.width / 2, 140), window.innerWidth - 140);
    const base: Popup = { x, y: below ? r.bottom : r.top, below, word, context: line.trim().slice(0, 280),
      result: null, error: null, phrase, count, saved: savedRef.current.has(word), auto: false, abbr };
    setPopup(base);
    try {
      let result: Translation;
      if (abbr) {
        // Abréviation : forme longue + sa traduction (liste courante, glossaire, sinon traduction automatique).
        const fr = abbr.fr ?? glossary(abbr.long) ?? (await translateWord(abbr.long)).fr;
        result = { word, fr, from: abbr.fr || glossary(abbr.long) ? "glossaire" : "auto" };
      } else result = await translateWord(word);
      // Mot composé coupé en fin de ligne (« antibiotic- / treatment ») : non traduit en un seul mot → on essaie en deux.
      if (!abbr && hyph && result.from === "auto" && normalizeWord(result.fr) === word && normalizeWord(hyph) !== word) {
        result = { ...(await translateWord(hyph.replace(/[-\u2010\u2011\u2013]/g, " "))), word };
      }
      if (current.current !== word) return;
      let p = { ...base, result };
      if (autoRef.current && count >= AUTO_ADD_AFTER && !savedRef.current.has(word)) {
        await save(word, vocabText(abbr, result.fr), base.context);
        p = { ...p, saved: true, auto: true };
      }
      setPopup(p);
    } catch (e) {
      if (current.current === word) setPopup({ ...base, error: (e as Error).message });
    }
  }

  async function save(word: string, fr: string, context: string) {
    await addVocab({ word, translation: fr, context: context || null, source: title || null });
    setSaved((s) => new Set(s).add(word));
  }

  function wordOf(e: React.SyntheticEvent): HTMLElement | null {
    const t = e.target as HTMLElement;
    return t.classList?.contains("w") ? t : null;
  }

  return (
    <div className="article-reader">
      <div className="article-bar">
        <div>
          <div className="eyebrow">Lecture de l'article · traduction au survol</div>
          <h1 className="page-title" style={{ margin: 0 }}>{title || "Article"}</h1>
        </div>
        <div className="article-actions">
          <label className="article-toggle">
            <input type="checkbox" checked={auto} onChange={(e) => { setAuto(e.target.checked); setAutoAdd(e.target.checked); }} />
            Ajouter tout seul les mots cherchés {AUTO_ADD_AFTER} fois
          </label>
          <Link className="btn" to="/outils/vocabulaire" target="_blank">📒 Mon vocabulaire ({saved.size})</Link>
          {pdfUrl && <a className="btn" href={pdfUrl} target="_blank" rel="noreferrer">PDF original</a>}
        </div>
      </div>
      <p className="muted small">Passe la souris sur un mot (ou touche-le sur téléphone) pour voir sa traduction.</p>
      {error && <ErrorBox message={error} />}
      {loading && !error && <Spinner />}
      <div className="article-pages" ref={pagesRef}
        onMouseOver={(e) => { const w = wordOf(e); if (!w) return; window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => show(w), 280); }}
        onMouseOut={() => window.clearTimeout(hoverTimer.current)}
        onClick={(e) => { const w = wordOf(e); if (w) { window.clearTimeout(hoverTimer.current); show(w); } else setPopup(null); }} />
      {popup && (
        <div className={"word-pop" + (popup.below ? " below" : "")} style={{ left: popup.x, top: popup.y }} role="dialog" aria-label={`Traduction de ${popup.word}`}>
          <button type="button" className="word-close" aria-label="Fermer" onClick={() => setPopup(null)}>×</button>
          <div className="word-en">{popup.word}</div>
          {popup.abbr && <div className="word-long">= {popup.abbr.long}</div>}
          {popup.result ? <div className="word-fr">{popup.result.fr}</div>
            : popup.error ? <div className="word-err">{popup.error}</div>
            : <div className="muted small">Traduction…</div>}
          {popup.phrase && <div className="word-phrase">« {popup.phrase.phrase} » : {popup.phrase.fr}</div>}
          {popup.abbr ? <div className="word-tag">{popup.abbr.from === "article" ? "Abréviation définie dans l'article" : "Abréviation courante"}</div>
            : popup.result?.from === "glossaire" && <div className="word-tag">Glossaire LCA</div>}
          {popup.count > 1 && <div className="muted small">Cherché {popup.count} fois</div>}
          {popup.result && (popup.saved
            ? <div className="word-saved">✓ {popup.auto ? "Ajouté tout seul à ta liste" : "Dans ta liste"}</div>
            : <button type="button" className="btn primary word-add"
                onClick={async () => { await save(popup.word, vocabText(popup.abbr, popup.result!.fr), popup.context); setPopup({ ...popup, saved: true }); }}>
                + Ma liste
              </button>)}
        </div>
      )}
    </div>
  );
}

// Découpe le texte de chaque bloc du calque en mots survolables, sans changer sa mise en page.
function splitWords(layer: HTMLElement) {
  const spans = layer.querySelectorAll<HTMLSpanElement>("span:not(.markedContent)");
  for (const span of spans) {
    if (span.children.length) continue;
    const text = span.textContent ?? "";
    if (!/[A-Za-z\uFB00-\uFB06]{2}/.test(text)) continue;
    const frag = document.createDocumentFragment();
    // Lettres + ligatures typographiques (ﬁ, ﬂ…) ; tirets et apostrophes internes gardés (« follow-up », « case–control »).
    for (const part of text.split(/([A-Za-z\uFB00-\uFB06][A-Za-z\uFB00-\uFB06'’\u2010\u2011\u2013-]*[A-Za-z\uFB00-\uFB06]|[A-Za-z\uFB00-\uFB06])/)) {
      if (!part) continue;
      if (/^[A-Za-z\uFB00-\uFB06]/.test(part)) {
        const w = document.createElement("span");
        w.className = "w";
        w.textContent = part;
        frag.append(w);
      } else frag.append(part);
    }
    span.textContent = "";
    span.append(frag);
  }
  joinCutWords(layer);
}

// Recolle les morceaux d'un même mot :
// - coupé par un tiret en fin de ligne (« myocar- » + « dial » → « myocardial ») ;
// - découpé en blocs collés sur la même ligne (ligature « fi » + « brosis » → « fibrosis »).
let joinId = 0;
const DASH = /[-\u00AD\u2010\u2011\u2013]/;
function joinCutWords(layer: HTMLElement) {
  const words = [...layer.querySelectorAll<HTMLElement>("span.w")];
  const range = document.createRange();
  const glue = (a: HTMLElement, b: HTMLElement): "tiret" | "colle" | null => {
    if (a.parentElement === b.parentElement) return null;
    range.setStartAfter(a);
    range.setEndBefore(b);
    const between = range.toString();
    if (/^[a-z\uFB00-\uFB06]/.test(b.textContent ?? "") && /^[ \t]*[-\u00AD\u2010\u2011][\s]*$/.test(between)) return "tiret";
    if (between !== "") return null;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const h = Math.max(ra.height, 1);
    return Math.abs(ra.bottom - rb.bottom) < h * 0.35 && rb.left - ra.right > -2 && rb.left - ra.right < h * 0.2 ? "colle" : null;
  };
  let group: HTMLElement[] = [];
  let full = "", hyph = "";
  const close = () => {
    if (group.length > 1) {
      const id = String(++joinId);
      for (const w of group) { w.dataset.join = id; w.dataset.full = full; w.dataset.hyph = hyph; }
    }
  };
  words.forEach((w, i) => {
    const how = i > 0 ? glue(words[i - 1], w) : null;
    const t = w.textContent ?? "";
    if (how && group.length) {
      // Mot déjà composé (« intention-to- / treat ») : on garde le tiret ; sinon coupure de syllabe.
      full += how === "tiret" && DASH.test(group[group.length - 1].textContent ?? "") ? "-" + t : t;
      hyph += (how === "tiret" ? "-" : "") + t;
      group.push(w);
    } else {
      close();
      group = [w]; full = t; hyph = t;
    }
  });
  close();
}

// Ce qu'on garde dans « Mon vocabulaire » pour une abréviation : forme longue et traduction.
function vocabText(abbr: Abbrev | null, fr: string): string {
  return abbr ? `${abbr.long} (${fr})` : fr;
}

// Texte d'une page, mots coupés recollés : sert à relever les abréviations définies dans l'article.
function layerText(layer: HTMLElement): string {
  let out = "";
  const seen = new Set<string>();
  for (const span of layer.querySelectorAll<HTMLElement>("span:not(.markedContent):not(.w)")) {
    for (const node of span.childNodes) {
      const el = node as HTMLElement;
      if (el.classList?.contains("w")) {
        const id = el.dataset.join;
        if (id) { if (!seen.has(id)) { seen.add(id); out += el.dataset.full; } continue; }
        out += el.textContent;
      } else {
        const t = node.textContent ?? "";
        const prev = node.previousSibling as HTMLElement | null;
        if (prev?.dataset?.join && /^\s*[-\u00AD\u2010\u2011]\s*$/.test(t) && !/\s/.test(t[0])) continue;
        out += t;
      }
    }
    out += " ";
  }
  return out.normalize("NFKC").replace(/\s+/g, " ");
}
