import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ankiExport, deleteVocab, listVocab, updateVocab, type VocabWord } from "../api/vocab";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";

// « Mon vocabulaire » : les mots anglais gardés depuis le lecteur d'article, à exporter en deck Anki.
export function VocabPage() {
  const [words, setWords] = useState<VocabWord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { listVocab().then(setWords).catch((e) => setError(e.message)); }, []);

  function download() {
    const blob = new Blob([ankiExport(words ?? [])], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "vocabulaire-anglais-anki.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function remove(w: VocabWord) {
    await deleteVocab(w.id);
    setWords((l) => l!.filter((x) => x.id !== w.id));
  }

  async function edit(w: VocabWord, translation: string) {
    const t = translation.trim();
    if (!t || t === w.translation) return;
    await updateVocab(w.id, t);
    setWords((l) => l!.map((x) => (x.id === w.id ? { ...x, translation: t } : x)));
  }

  return (
    <>
      <div className="eyebrow"><Link to="/outils">Outils</Link></div>
      <h1 className="page-title">Mon vocabulaire</h1>
      <p className="muted">Les mots anglais gardés en lisant les articles (bouton « + Ma liste », ou tout seuls quand tu les cherches plusieurs fois).
        Corrige une traduction en cliquant dessus.</p>
      {error && <ErrorBox message={error} />}
      {!words && !error && <Spinner />}
      {words && words.length === 0 && <Empty>Pas encore de mot. Ouvre l'article d'un TD de LCA (S'entraîner → Dossiers) et survole un mot.</Empty>}
      {words && words.length > 0 && (
        <>
          <section className="card vocab-export">
            <div>
              <b>Réviser avec Anki</b>
              <p className="muted small">Télécharge le fichier, puis dans Anki : Fichier → Importer → choisis le fichier. Un paquet
                « La Médecine du Peuple::Vocabulaire anglais » est créé (recto : mot anglais, verso : traduction, avec la phrase de l'article).</p>
            </div>
            <button type="button" className="btn primary" onClick={download}>⬇️ Deck Anki ({plural(words.length, "mot")})</button>
          </section>
          <ul className="vocab-list">
            {words.map((w) => (
              <li key={w.id} className="card">
                <div className="vocab-main">
                  <span className="vocab-en">{w.word}</span>
                  <input className="input vocab-fr" defaultValue={w.translation} aria-label={`Traduction de ${w.word}`}
                    onBlur={(e) => edit(w, e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
                  <button type="button" className="btn" aria-label={`Retirer ${w.word}`} onClick={() => remove(w)}>Retirer</button>
                </div>
                {w.context && <p className="muted small vocab-ctx">« {w.context} »{w.source ? ` · ${w.source}` : ""}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
