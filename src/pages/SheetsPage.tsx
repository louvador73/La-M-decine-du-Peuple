import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSheet, groupSheets, listSheets, sheetUrl } from "../api/sheets";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";

// Liste des fiches de cours, par matière puis par chapitre.
export function SheetsPage() {
  const { data: sheets, error } = useAsync(listSheets, []);
  const [subject, setSubject] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  if (error) return <ErrorBox message={error} />;
  if (!sheets) return <Spinner />;

  const groups = groupSheets(sheets);
  const subjects = [...groups.keys()];
  const current = subject && groups.has(subject) ? subject : subjects[0];
  const needle = search.trim().toLowerCase();

  return (
    <>
      <h1 className="page-title">Fiches de cours</h1>
      {subjects.length === 0 ? <Empty>Aucune fiche pour l'instant.</Empty> : (
        <>
          {subjects.length > 1 && (
            <Chips value={current} onChange={setSubject} options={subjects.map((s) => [s, s] as [string, string])} />
          )}
          <section className="card">
            <div className="toolbar">
              <h2>{current}</h2>
              <input className="input" type="search" placeholder="Rechercher une fiche" value={search}
                onChange={(e) => setSearch(e.target.value)} />
            </div>
            {[...groups.get(current)!].map(([chapter, list]) => {
              const shown = list.filter((s) => !needle || s.title.toLowerCase().includes(needle));
              if (!shown.length) return null;
              return (
                <div key={chapter}>
                  {chapter && <h3>{chapter}</h3>}
                  <ul className="qlist">
                    {shown.map((s) => (
                      <li key={s.id}>
                        <Link className="qlink" to={`/fiches/${s.id}`}>{s.title}</Link>
                        <span className="qx"><span className="tag">PDF</span></span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        </>
      )}
    </>
  );
}

// Lecture d'une fiche : le PDF intégré à la page, avec un lien pour l'ouvrir en plein écran.
export function SheetView() {
  const { id } = useParams();
  const { data, error } = useAsync(async () => {
    const sheet = await getSheet(id!);
    if (!sheet) throw new Error("Fiche introuvable");
    return { sheet, url: await sheetUrl(sheet) };
  }, [id]);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const { sheet, url } = data;

  return (
    <>
      <p className="muted small crumbs">
        <Link to="/fiches">Fiches de cours</Link> › {sheet.subject}{sheet.chapter ? ` › ${sheet.chapter}` : ""}
      </p>
      <div className="toolbar">
        <h1 className="page-title">{sheet.title}</h1>
        <a className="btn primary" href={url} target="_blank" rel="noreferrer">Ouvrir le PDF</a>
      </div>
      <iframe className="pdf-frame" src={url} title={sheet.title} />
    </>
  );
}
