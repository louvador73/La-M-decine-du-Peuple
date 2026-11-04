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
        <Link to="/outils/radio" className="tool-card">
          <div className="tool-visual tool-radio" aria-hidden="true">
            <svg viewBox="0 0 400 140"><rect width="400" height="140" fill="#000" /><ellipse cx="200" cy="74" rx="150" ry="62" fill="#878787" /><ellipse cx="200" cy="76" rx="132" ry="50" fill="#050505" />
              <path d="M150,40 C130,60 132,100 165,118 L250,120 C290,110 300,70 270,40 Z" fill="#2c2c2c" /><ellipse cx="180" cy="62" rx="14" ry="14" fill="#f6f6f6" /><ellipse cx="226" cy="54" rx="13" ry="11" fill="#f6f6f6" /><ellipse cx="234" cy="104" rx="11" ry="11" fill="#f6f6f6" /><ellipse cx="200" cy="124" rx="18" ry="12" fill="#ececec" /></svg>
          </div>
          <div>
            <h2>Atlas de radiologie</h2>
            <p className="muted small">Les 121 images des cours de radio du SEPI 3 de cardio, avec leur légende et un schéma explicatif pour les cas importants. Quiz : repère une structure ou devine la pathologie.</p>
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
