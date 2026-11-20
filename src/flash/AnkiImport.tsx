// Import d'un paquet Anki (.apkg) : lu dans le navigateur, images envoyées dans l'espace « flashcards »,
// cartes nettoyées puis enregistrées. Chargé à part (sql.js, fflate, fzstd ne pèsent que sur cette page).
import { useState } from "react";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { addCards, createDeck, uploadFlashImage, imageType, type FlashDeck } from "../api/flash";
import { useAuth } from "../auth/AuthProvider";
import { isQcmCard, readApkg, type AnkiDeck } from "../lib/anki";
import { sanitizeHtml } from "../lib/sanitize";
import type { Tag } from "../types";

export function AnkiGuide() {
  return (
    <div className="anki-guide">
      <h3>Exporter ton paquet depuis Anki</h3>
      <ol>
        <li><strong>Sur ordinateur (Anki)</strong> : clique sur la roue ⚙️ à droite du paquet → <em>Exporter…</em>
          (ou menu <em>Fichier → Exporter…</em>).</li>
        <li>Format : <strong>Paquet de cartes Anki (.apkg)</strong>, choisis ton paquet, coche
          <strong> Inclure les médias</strong> (pour garder les images). Décoche « Inclure les informations de planification ».</li>
        <li>Clique sur <em>Exporter</em> : un fichier <code>.apkg</code> est enregistré sur ton ordinateur.</li>
        <li><strong>Sur téléphone</strong> : AnkiDroid → menu ⋮ du paquet → <em>Exporter</em> ; AnkiMobile (iPhone) →
          appui long sur le paquet → <em>Exporter</em> → Enregistrer dans Fichiers.</li>
        <li>Reviens ici et choisis le fichier ci-dessous. Tes révisions repartent de zéro sur le site.</li>
      </ol>
      <p className="muted small">Les cartes « Basique » (recto / verso) et « Texte à trous » sont reprises ; les sons ne le sont pas.
        Si le site te dit que le format est trop récent, réexporte en cochant « Prise en charge des anciennes versions d'Anki ».
        Ton paquet reste privé : toi seul le vois.</p>
    </div>
  );
}

export function AnkiImport({ ues, onDone, onCancel }: { ues: Tag[]; onDone: (deck: FlashDeck) => void; onCancel: () => void }) {
  const { profile } = useAuth();
  const canEdit = profile?.role === "admin" || profile?.role === "editor";
  const [parsed, setParsed] = useState<AnkiDeck | null>(null);
  const [title, setTitle] = useState("");
  const [ue, setUe] = useState("");
  const [official, setOfficial] = useState(false);
  const [source, setSource] = useState("");
  const [skipQcm, setSkipQcm] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setParsed(null);
    if (file.size > 150 * 1024 * 1024) { setError("Fichier trop lourd (150 Mo au plus)."); return; }
    setBusy("Lecture du paquet…");
    try {
      const deck = await readApkg(await file.arrayBuffer(), wasmUrl);
      if (!deck.cards.length) throw new Error("Aucune carte trouvée dans ce paquet.");
      if (deck.cards.length > 5000) throw new Error(`Ce paquet a ${deck.cards.length} cartes : 5 000 au plus. Exporte-le en plusieurs morceaux (sous-paquets).`);
      setParsed(deck);
      setTitle(deck.title);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    if (!parsed || !profile) return;
    setError(null);
    try {
      // 1. Images citées par les cartes.
      const urls = new Map<string, string>();
      const images = [...parsed.media].filter(([name, data]) => imageType(name) && data.length <= 2 * 1024 * 1024);
      const folder = official ? "officiel" : profile.id;
      let n = 0;
      for (const [name, data] of images) {
        setBusy(`Envoi des images… ${++n} / ${images.length}`);
        urls.set(name, await uploadFlashImage(folder, name, data));
      }
      // 2. Cartes nettoyées (images remplacées par leur adresse, celles qui manquent retirées).
      const img = (src: string) => {
        let name = src;
        try { name = decodeURIComponent(src); } catch { /* nom tel quel */ }
        return urls.get(name) ?? urls.get(src) ?? (/^https:\/\//.test(src) ? src : null);
      };
      const cards = parsed.cards
        .filter((c) => !(skipQcm && isQcmCard(c)))
        .map((c) => ({ front: sanitizeHtml(c.front, img).slice(0, 20000), back: sanitizeHtml(c.back, img).slice(0, 20000), subdeck: c.deck ?? null }))
        .filter((c) => c.front.replace(/<[^>]*>/g, "").trim() || /<img/.test(c.front));
      setBusy("Création du paquet…");
      const deck = await createDeck({
        title: title.trim().slice(0, 120) || "Paquet importé", ue_tag_id: ue || null, official, owner: profile.id,
        source: official ? (source.trim() || null) : "Importé d'Anki",
      });
      await addCards(deck.id, cards, (done) => setBusy(`Enregistrement des cartes… ${done} / ${cards.length}`));
      onDone(deck);
    } catch (e) {
      setError(`Import interrompu : ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }

  const qcmCount = parsed ? parsed.cards.filter(isQcmCard).length : 0;
  const kept = parsed ? parsed.cards.length - (skipQcm ? qcmCount : 0) : 0;
  const preview = parsed?.cards.filter((c) => !(skipQcm && isQcmCard(c))).slice(0, 3) ?? [];
  const subCount = parsed ? new Set(parsed.cards.map((c) => c.deck?.split("::")[0]).filter(Boolean)).size : 0;
  const missing = parsed ? [...parsed.media.keys()].filter((n) => !imageType(n)).length : 0;
  return (
    <section className="card anki-import">
      <div className="anki-import-head">
        <h2>Importer un paquet Anki</h2>
        <button type="button" className="link" onClick={onCancel}>Fermer</button>
      </div>
      <AnkiGuide />
      <label className="btn primary chunky anki-file">
        {parsed ? "Choisir un autre fichier" : "Choisir mon fichier .apkg"}
        <input type="file" accept=".apkg,.colpkg" onChange={(e) => pick(e.target.files?.[0])} disabled={!!busy} hidden />
      </label>
      {busy && <p className="muted">{busy}</p>}
      {error && <div className="alert bad">{error}</div>}
      {parsed && (
        <div className="anki-preview">
          <p><strong>{parsed.cards.length} cartes</strong> trouvées{parsed.media.size ? `, ${parsed.media.size} image${parsed.media.size > 1 ? "s" : ""}` : ""}
            {parsed.skipped ? ` · ${parsed.skipped} note${parsed.skipped > 1 ? "s" : ""} vide${parsed.skipped > 1 ? "s" : ""} ignorée${parsed.skipped > 1 ? "s" : ""}` : ""}
            {subCount ? ` · ${subCount} sous-paquets (gardés : tu pourras les réviser séparément)` : ""}
            {missing ? ` · ${missing} média${missing > 1 ? "s" : ""} non pris en charge` : ""}.</p>
          <label className="field"><span>Nom du paquet</span>
            <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="field"><span>Matière (facultatif)</span>
            <select className="input" value={ue} onChange={(e) => setUe(e.target.value)}>
              <option value="">— Aucune —</option>
              {ues.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          {qcmCount > 0 && (
            <label className="select-all">
              <input type="checkbox" checked={skipQcm} onChange={(e) => setSkipQcm(e.target.checked)} />
              <span>Ne pas importer {qcmCount > 1 ? `les ${qcmCount} cartes QCM` : "la carte QCM"} (énoncé avec A, B, C… et « Réponse : … » au verso) : elles ont leur place dans les QCM</span>
            </label>
          )}
          {canEdit && (
            <>
              <label className="select-all">
                <input type="checkbox" checked={official} onChange={(e) => setOfficial(e.target.checked)} />
                <span>Paquet officiel (visible de tous les inscrits de cette matière)</span>
              </label>
              {official && (
                <label className="field"><span>Origine affichée</span>
                  <input className="input" value={source} placeholder="Ex. Paquet Anki de la corpo" onChange={(e) => setSource(e.target.value)} />
                </label>
              )}
            </>
          )}
          <h3>Aperçu</h3>
          <div className="anki-preview-cards">
            {preview.map((c, i) => (
              <div key={i} className="anki-preview-card">
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.front, () => null) }} />
                <hr />
                <div className="muted" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.back, () => null) }} />
              </div>
            ))}
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={onCancel} disabled={!!busy}>Annuler</button>
            <button type="button" className="btn primary chunky" onClick={save} disabled={!!busy || !title.trim() || !kept}>Importer {kept} cartes</button>
          </div>
        </div>
      )}
    </section>
  );
}
