import { Link } from "react-router-dom";
import { EcgStrip } from "../components/EcgStrip";
import { DRAWN_CARDS } from "../lib/ecgAtlas";

// Onglet « Outils » : les aides à la révision qui ne sont pas des QCM.
export function ToolsPage() {
  return (
    <>
      <h1 className="page-title">Outils</h1>
      <div className="tools-grid">
        <Link to="/outils/ecg" className="tool-card">
          <div className="tool-visual"><EcgStrip trace="fa" showMarks={false} /></div>
          <div>
            <h2>Atlas ECG</h2>
            <p className="muted small">{DRAWN_CARDS.length} tracés à reconnaître : rythme, conduction, ischémie. Clique sur un tracé pour voir les signes à repérer, ou teste-toi en mode « Devine ».</p>
          </div>
        </Link>
        <Link to="/outils/gram" className="tool-card">
          <div className="tool-visual tool-gram" aria-hidden="true"><span className="pos">Gram +</span><span className="neg">Gram −</span></div>
          <div>
            <h2>Gram + ou Gram − ?</h2>
            <p className="muted small">Un nom de bactérie de tes cours d'infectio, deux boutons : 20 germes par partie, avec la forme de chacun et ton record.</p>
          </div>
        </Link>
        <Link to="/outils/vocabulaire" className="tool-card">
          <div className="tool-visual tool-emoji" aria-hidden="true">📒</div>
          <div>
            <h2>Mon vocabulaire</h2>
            <p className="muted small">Les mots anglais gardés en lisant les articles de LCA, avec leur traduction. Télécharge-les en deck Anki pour les revoir.</p>
          </div>
        </Link>
      </div>
    </>
  );
}
