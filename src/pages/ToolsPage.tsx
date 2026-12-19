import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { EcgStrip } from "../components/EcgStrip";
import { CoursHeader } from "../components/CoursHeader";
import { Spinner } from "../components/ui";
import { DRAWN_CARDS } from "../lib/ecgAtlas";
import { useFiliere } from "../lib/filiere";
import { HISTO_FIGURES, HISTO_QUIZ } from "../lib/histoAtlas";
import { POINT_ITEMS } from "../lib/histoDig";
import { IMAGERIE_CASES } from "../lib/imagerieAtlas";
import { hiddenUeNames } from "../lib/useLibrary";

// Outils rattachés à une filière plutôt qu'à une UE (19/12) : la chimie thérapeutique est propre à la pharma.
const TOOL_FILIERE = { chimie: "pharma" } as const;

// UE de chaque outil (une liste = visible si l'une des UE l'est) : un étudiant ne voit que les outils des UE de son année (les P2 ne voient pas ceux de D1).
const TOOL_UE = { histodig: "Appareil digestif", imag: ["Appareil digestif", "Appareil locomoteur"], histo: "Hémato-Cancéro", ecg: "Cardiologie", radio: "Cardiologie", gram: "Infectiologie", vocab: "LCA" } as const;

// Onglet « Outils » : les aides à la révision qui ne sont pas des QCM.
export function ToolsPage() {
  const { profile } = useAuth();
  const filiere = useFiliere();
  const [hidden, setHidden] = useState<Set<string> | null>(null);
  useEffect(() => {
    let alive = true;
    hiddenUeNames(profile).then((h) => alive && setHidden(h)).catch(() => alive && setHidden(new Set()));
    return () => { alive = false; };
  }, [profile]);
  if (!hidden) return <Spinner />;
  const show = (k: keyof typeof TOOL_UE) => ([] as string[]).concat(TOOL_UE[k]).some((ue) => !hidden.has(ue));
  const showF = (k: keyof typeof TOOL_FILIERE) => filiere.id === TOOL_FILIERE[k];
  const none = !(Object.keys(TOOL_UE) as (keyof typeof TOOL_UE)[]).some(show)
    && !(Object.keys(TOOL_FILIERE) as (keyof typeof TOOL_FILIERE)[]).some(showF);
  return (
    <>
      <CoursHeader title="Outils" />
      {none && <p className="muted">Les outils de ton année arrivent bientôt : en attendant, entraîne-toi sur les QCM et les annales.</p>}
      <div className="tools-grid">
        {showF("chimie") && <Link to="/outils/chimie-therapeutique" className="tool-card">
          <div className="tool-visual tool-chimie" aria-hidden="true">
            <svg viewBox="0 0 400 140"><g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
              <path d="M150,42 L186,42 L186,80 L150,80 Z" /><path d="M186,80 L224,92 L246,62 L222,34 L190,44" />
              <path d="M150,42 L118,30" /><path d="M150,80 L118,96" /><path d="M246,62 L282,62" />
            </g><circle cx="110" cy="26" r="9" fill="currentColor" /><circle cx="110" cy="100" r="9" fill="currentColor" /><circle cx="292" cy="62" r="9" fill="currentColor" /></svg>
          </div>
          <div>
            <h2>Chimie thérapeutique</h2>
            <p className="muted small">Construis la molécule substituant par substituant et regarde bouger le spectre, la stabilité et l'absorption. Puis joue à « Quelle famille ? ».</p>
          </div>
        </Link>}
        {show("histodig") && <Link to="/outils/histologie-dig" className="tool-card">
          <div className="tool-visual tool-histo" aria-hidden="true"><img src="/histo-dig/oeso_estomac-035-053.jpg" alt="" /></div>
          <div>
            <h2>Histologie de l'appareil digestif</h2>
            <p className="muted small">Deux quiz sur les coupes des cours d'histologie du SEPI 1 de dig : reconnais l'organe d'une coupe, ou nomme la structure pointée ({POINT_ITEMS.length} repères).</p>
          </div>
        </Link>}
        {show("imag") && <Link to="/outils/imagerie" className="tool-card">
          <div className="tool-visual tool-imag" aria-hidden="true"><img src="/imagerie/colon-axial.jpg" alt="" /></div>
          <div>
            <h2>Pointe l'anomalie</h2>
            <p className="muted small">{IMAGERIE_CASES.length} coupes de scanner, d'IRM et d'échographie de dig et de loco : touche l'anomalie, puis vois les flèches du prof et l'explication du cours.</p>
          </div>
        </Link>}
        {show("histo") && <Link to="/outils/histologie" className="tool-card">
          <div className="tool-visual tool-histo" aria-hidden="true"><img src="/histo/quiz/q-22.jpg" alt="" /></div>
          <div>
            <h2>Histologie du sein et de la prostate</h2>
            <p className="muted small">Les {HISTO_FIGURES.filter((f) => f.kind === "coupe").length} coupes histologiques du cours du SEPI 2 d'hémato à faire défiler d'un toucher, puis un quiz : reconnais {HISTO_QUIZ.length} coupes sans leur légende.</p>
          </div>
        </Link>}
        {show("ecg") && <Link to="/outils/ecg" className="tool-card">
          <div className="tool-visual"><EcgStrip trace="fa" showMarks={false} /></div>
          <div>
            <h2>Atlas ECG</h2>
            <p className="muted small">{DRAWN_CARDS.length} tracés à reconnaître : rythme, conduction, ischémie. Clique sur un tracé pour voir les signes à repérer, ou teste-toi en mode « Devine ».</p>
          </div>
        </Link>}
        {show("radio") && <Link to="/outils/radio" className="tool-card">
          <div className="tool-visual tool-radio" aria-hidden="true">
            <svg viewBox="0 0 400 140"><rect width="400" height="140" fill="#000" /><ellipse cx="200" cy="74" rx="150" ry="62" fill="#878787" /><ellipse cx="200" cy="76" rx="132" ry="50" fill="#050505" />
              <path d="M150,40 C130,60 132,100 165,118 L250,120 C290,110 300,70 270,40 Z" fill="#2c2c2c" /><ellipse cx="180" cy="62" rx="14" ry="14" fill="#f6f6f6" /><ellipse cx="226" cy="54" rx="13" ry="11" fill="#f6f6f6" /><ellipse cx="234" cy="104" rx="11" ry="11" fill="#f6f6f6" /><ellipse cx="200" cy="124" rx="18" ry="12" fill="#ececec" /></svg>
          </div>
          <div>
            <h2>Atlas de radiologie</h2>
            <p className="muted small">Les 121 images des cours de radio du SEPI 3 de cardio, avec leur légende et un schéma explicatif pour les cas importants. Quiz : repère une structure ou devine la pathologie.</p>
          </div>
        </Link>}
        {show("gram") && <Link to="/outils/gram" className="tool-card">
          <div className="tool-visual tool-gram" aria-hidden="true"><span className="pos">Gram +</span><span className="neg">Gram −</span></div>
          <div>
            <h2>Gram + ou Gram − ?</h2>
            <p className="muted small">Un nom de bactérie de tes cours d'infectio, deux boutons : 20 germes par partie, avec la forme de chacun et ton record.</p>
          </div>
        </Link>}
        {show("vocab") && <Link to="/outils/vocabulaire" className="tool-card">
          <div className="tool-visual tool-emoji" aria-hidden="true">📒</div>
          <div>
            <h2>Mon vocabulaire</h2>
            <p className="muted small">Les mots anglais gardés en lisant les articles de LCA, avec leur traduction. Télécharge-les en deck Anki pour les revoir.</p>
          </div>
        </Link>}
      </div>
    </>
  );
}
