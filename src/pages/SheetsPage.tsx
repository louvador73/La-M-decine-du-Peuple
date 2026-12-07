import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { recordSheetRead } from "../api/quests";
import { hessSheetIds, useAccess } from "../lib/access";
import { HessLock } from "../components/Hess";
import { CoursHeader } from "../components/CoursHeader";
import { SubjectIcon } from "../components/SubjectIcon";
import { getSheet, groupSheets, listSheets, sheetUrl } from "../api/sheets";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";
import { useAsync } from "../lib/useAsync";
import { hiddenUeNames } from "../lib/useLibrary";
import type { CourseSheet } from "../types";

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

// Lien vers un dossier : /fiches?matiere=…&chapitre=…
export function folderLink(subject?: string, chapter?: string | null) {
  const params = new URLSearchParams();
  if (subject) params.set("matiere", subject);
  if (subject && chapter) params.set("chapitre", chapter);
  const q = params.toString();
  return q ? `/fiches?${q}` : "/fiches";
}

// subject : dossier d'une matière, avec son pictogramme (comme les tuiles des QCM) au lieu du dossier.
function Folder({ to, name, count, sub, subject }: { to: string; name: string; count: number; sub?: string; subject?: boolean }) {
  return (
    <Link className="folder" to={to}>
      {subject ? <SubjectIcon name={name} size={40} /> : <svg className="folder-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2.5h7A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
      </svg>}
      <span className="folder-name">{name}</span>
      <span className="muted small">{sub ? `${sub} · ` : ""}{plural(count, "fiche")}</span>
    </Link>
  );
}

function SheetList({ sheets, showPath }: { sheets: CourseSheet[]; showPath?: boolean }) {
  return (
    <ul className="qlist">
      {sheets.map((s) => (
        <li key={s.id}>
          <Link className="qlink" to={`/fiches/${s.id}`}>{s.title}</Link>
          <span className="qx">
            {showPath && <span className="muted small">{s.subject}{s.chapter ? ` › ${s.chapter}` : ""}</span>}
            <span className="tag">PDF</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Fiches de cours rangées en dossiers : matières, puis chapitres, puis fiches.
export function SheetsPage() {
  const { profile } = useAuth();
  // Seules les fiches des UE de l'année de l'étudiant sont affichées.
  // Mode Hess (src/lib/access.ts) : seulement la 1re fiche de chaque matière.
  const { hess } = useAccess();
  const { data: sheets, error } = useAsync(async () => {
    const [all, hidden] = await Promise.all([listSheets(), hiddenUeNames(profile)]);
    const mine = all.filter((s) => !hidden.has(s.subject));
    if (!hess) return mine;
    const open = hessSheetIds(mine);
    return mine.filter((s) => open.has(s.id));
  }, [profile?.id, hess]);
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");

  if (error) return <ErrorBox message={error} />;
  if (!sheets) return <Spinner />;

  const groups = groupSheets(sheets);
  const subject = params.get("matiere");
  const chapters = subject ? groups.get(subject) : undefined;
  const chapter = chapters ? params.get("chapitre") : null;
  const inChapter = chapter !== null && chapters?.has(chapter) ? chapters.get(chapter)! : null;

  const needle = search.trim().toLowerCase();
  const scope = inChapter ?? (chapters ? [...chapters.values()].flat() : sheets);
  const found = needle ? scope.filter((s) => s.title.toLowerCase().includes(needle)) : null;

  let body;
  if (found) {
    body = found.length ? <SheetList sheets={found} showPath={!inChapter} /> : <Empty>Aucune fiche ne correspond.</Empty>;
  } else if (inChapter) {
    body = <SheetList sheets={inChapter} />;
  } else if (chapters) {
    // Les fiches sans chapitre restent à la racine de la matière.
    const loose = chapters.get("") ?? [];
    body = (
      <>
        <div className="folders">
          {[...chapters].filter(([c]) => c).map(([c, list]) => (
            <Folder key={c} to={folderLink(subject!, c)} name={c} count={list.length} />
          ))}
        </div>
        {loose.length > 0 && <SheetList sheets={loose} />}
      </>
    );
  } else {
    body = (
      <div className="folders">
        {[...groups].map(([s, chs]) => {
          const count = [...chs.values()].reduce((n, l) => n + l.length, 0);
          const named = [...chs.keys()].filter((c) => c).length;
          return <Folder key={s} to={folderLink(s)} name={s} count={count} sub={named ? plural(named, "dossier") : undefined} subject />;
        })}
      </div>
    );
  }

  return (
    <>
      <CoursHeader />
      {hess && (
        <p className="card hess-banner" data-hess-banner>
          <span className="hess-pill static">🔒 Mode Hess</span> 1re fiche de chaque matière seulement ·{" "}
          <Link to="/soutenir">adhère pour toutes les fiches (5 à 15 €)</Link>
        </p>
      )}
      {sheets.length === 0 ? <Empty>Aucune fiche pour l'instant.</Empty> : (
        <section className="card">
          <div className="toolbar">
            <h2 className="crumbs-title">
              {chapters ? <Link to={folderLink()}>Toutes les matières</Link> : "Toutes les matières"}
              {chapters && <> › {inChapter ? <Link to={folderLink(subject!)}>{subject}</Link> : subject}</>}
              {inChapter && <> › {chapter}</>}
            </h2>
            <input className="input" type="search" placeholder="Rechercher une fiche" value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
          {body}
        </section>
      )}
    </>
  );
}

// Lecture d'une fiche : le PDF intégré à la page, avec un lien pour l'ouvrir en plein écran.
export function SheetView() {
  const { id } = useParams();
  const { profile } = useAuth();
  const { hess } = useAccess();
  const { data, error } = useAsync(async () => {
    const sheet = await getSheet(id!);
    if (!sheet) throw new Error("Fiche introuvable");
    if (hess) {
      const [all, hidden] = await Promise.all([listSheets(), hiddenUeNames(profile)]);
      if (!hessSheetIds(all.filter((s) => !hidden.has(s.subject))).has(sheet.id)) return { sheet, url: null };
    }
    return { sheet, url: await sheetUrl(sheet) };
  }, [id, hess]);
  useEffect(() => {
    if (id) recordSheetRead(id).catch(() => {});
  }, [id]);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const { sheet, url } = data;
  if (!url) return <HessLock what="Cette fiche" />;

  return (
    <>
      <p className="muted small crumbs">
        <Link to="/fiches">Fiches de cours</Link> › <Link to={folderLink(sheet.subject)}>{sheet.subject}</Link>
        {sheet.chapter && <> › <Link to={folderLink(sheet.subject, sheet.chapter)}>{sheet.chapter}</Link></>}
      </p>
      <div className="toolbar">
        <h1 className="page-title">{sheet.title}</h1>
        <a className="btn primary" href={url} target="_blank" rel="noreferrer">Ouvrir le PDF</a>
      </div>
      <iframe className="pdf-frame" src={url} title={sheet.title} />
    </>
  );
}
