import { lazy, Suspense, useEffect } from "react";
import { HessGate } from "./components/Hess";
import { Spinner } from "./components/ui";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import { useApplyFiliere } from "./lib/filiere";
import { Layout } from "./components/Layout";
import { hideSplash } from "./lib/splash";
import { isConfigured } from "./lib/supabase";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { FirstPasswordPage, PasswordPage } from "./pages/PasswordPage";
import { SignupPage } from "./pages/SignupPage";
import { StudyPage } from "./pages/StudyPage";

// Pages chargées à la demande (25/11) : avant, tout le site (administration comprise) partait dans un seul fichier
// de 786 Ko à l'ouverture. Seules l'accueil, la connexion et S'entraîner restent dans le fichier principal ;
// le Suspense est dans Layout (et AdminLayout), autour de l'Outlet : la navigation reste affichée pendant le chargement.
const AdminLayout = lazy(() => import("./admin/AdminLayout").then((m) => ({ default: m.AdminLayout })));
const BanksAdmin = lazy(() => import("./admin/BanksAdmin").then((m) => ({ default: m.BanksAdmin })));
const CasesAdmin = lazy(() => import("./admin/CasesAdmin").then((m) => ({ default: m.CasesAdmin })));
const ImportAdmin = lazy(() => import("./admin/ImportAdmin").then((m) => ({ default: m.ImportAdmin })));
const InvitesAdmin = lazy(() => import("./admin/InvitesAdmin").then((m) => ({ default: m.InvitesAdmin })));
const QuestionEditor = lazy(() => import("./admin/QuestionEditor").then((m) => ({ default: m.QuestionEditor })));
const PromosAdmin = lazy(() => import("./admin/PromosAdmin").then((m) => ({ default: m.PromosAdmin })));
const QuestionsAdmin = lazy(() => import("./admin/QuestionsAdmin").then((m) => ({ default: m.QuestionsAdmin })));
const SheetsAdmin = lazy(() => import("./admin/SheetsAdmin").then((m) => ({ default: m.SheetsAdmin })));
const FeedbackAdmin = lazy(() => import("./admin/FeedbackAdmin").then((m) => ({ default: m.FeedbackAdmin })));
const ReportsAdmin = lazy(() => import("./admin/ReportsAdmin").then((m) => ({ default: m.ReportsAdmin })));
const EcgAdmin = lazy(() => import("./admin/EcgAdmin").then((m) => ({ default: m.EcgAdmin })));
const TagsAdmin = lazy(() => import("./admin/TagsAdmin").then((m) => ({ default: m.TagsAdmin })));
const UsersAdmin = lazy(() => import("./admin/UsersAdmin").then((m) => ({ default: m.UsersAdmin })));
const FlashcardsPage = lazy(() => import("./pages/FlashcardsPage").then((m) => ({ default: m.FlashcardsPage })));
const AncragePage = lazy(() => import("./pages/AncragePage").then((m) => ({ default: m.AncragePage })));
const EcgAtlasPage = lazy(() => import("./pages/EcgAtlasPage").then((m) => ({ default: m.EcgAtlasPage })));
const VocabPage = lazy(() => import("./pages/VocabPage").then((m) => ({ default: m.VocabPage })));
const GramGamePage = lazy(() => import("./pages/GramGamePage").then((m) => ({ default: m.GramGamePage })));
const ToolsPage = lazy(() => import("./pages/ToolsPage").then((m) => ({ default: m.ToolsPage })));
const CasesPage = lazy(() => import("./pages/CasesPage").then((m) => ({ default: m.CasesPage })));
const ParcoursPage = lazy(() => import("./pages/ParcoursPage").then((m) => ({ default: m.ParcoursPage })));
const DuelPlayPage = lazy(() => import("./pages/DuelPlayPage").then((m) => ({ default: m.DuelPlayPage })));
const DuelsPage = lazy(() => import("./pages/DuelsPage").then((m) => ({ default: m.DuelsPage })));
const LeaderboardPage = lazy(() => import("./pages/LeaderboardPage").then((m) => ({ default: m.LeaderboardPage })));
const ProgressPage = lazy(() => import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage })));
const RanksPage = lazy(() => import("./pages/RanksPage").then((m) => ({ default: m.RanksPage })));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage").then((m) => ({ default: m.AchievementsPage })));
const PlayerPage = lazy(() => import("./pages/PlayerPage").then((m) => ({ default: m.PlayerPage })));
const RecapPage = lazy(() => import("./pages/RecapPage").then((m) => ({ default: m.RecapPage })));
const SheetsPage = lazy(() => import("./pages/SheetsPage").then((m) => ({ default: m.SheetsPage })));
const SheetView = lazy(() => import("./pages/SheetsPage").then((m) => ({ default: m.SheetView })));
const ShopPage = lazy(() => import("./pages/ShopPage").then((m) => ({ default: m.ShopPage })));
const SurveyPage = lazy(() => import("./pages/SurveyPage").then((m) => ({ default: m.SurveyPage })));
const SurveyAdmin = lazy(() => import("./admin/SurveyAdmin").then((m) => ({ default: m.SurveyAdmin })));
const FeedbackPage = lazy(() => import("./pages/FeedbackPage").then((m) => ({ default: m.FeedbackPage })));
const ImagerieAtlasPage = lazy(() => import("./pages/ImagerieAtlasPage").then((m) => ({ default: m.ImagerieAtlasPage })));
const HistoDigPage = lazy(() => import("./pages/HistoDigPage").then((m) => ({ default: m.HistoDigPage })));
const ChimieTherapeutiquePage = lazy(() => import("./pages/ChimieTherapeutiquePage").then((m) => ({ default: m.ChimieTherapeutiquePage })));
const ChimieAntibiotiquesPage = lazy(() => import("./pages/ChimieAntibiotiquesPage").then((m) => ({ default: m.ChimieAntibiotiquesPage })));
const HistoAtlasPage = lazy(() => import("./pages/HistoAtlasPage").then((m) => ({ default: m.HistoAtlasPage })));
const RadioAtlasPage = lazy(() => import("./pages/RadioAtlasPage").then((m) => ({ default: m.RadioAtlasPage })));
const ArticlePage = lazy(() => import("./pages/ArticlePage").then((m) => ({ default: m.ArticlePage })));
const ReadinessPage = lazy(() => import("./pages/ReadinessPage").then((m) => ({ default: m.ReadinessPage })));
const AgendaPage = lazy(() => import("./pages/AgendaPage").then((m) => ({ default: m.AgendaPage })));
const PartielsPage = lazy(() => import("./pages/PartielsPage").then((m) => ({ default: m.PartielsPage })));
const MePage = lazy(() => import("./pages/MePage"));
const ProposePage = lazy(() => import("./pages/ProposePage").then((m) => ({ default: m.ProposePage })));
const TeamPage = lazy(() => import("./pages/TeamPage").then((m) => ({ default: m.TeamPage })));
const ProposalsAdmin = lazy(() => import("./admin/ProposalsAdmin").then((m) => ({ default: m.ProposalsAdmin })));
const CourseLookupPage = lazy(() => import("./components/CourseLookup"));
const SupportPage = lazy(() => import("./pages/SupportPage").then((m) => ({ default: m.SupportPage })));

// Préchargement (25/11) : une fois l'accueil affiché, le navigateur télécharge les autres pages pendant qu'il ne fait rien,
// pour que la première ouverture de chaque page soit instantanée (sans le rond de chargement du découpage en pages).
const PAGES = [
  () => import("./admin/AdminLayout"),
  () => import("./admin/BanksAdmin"),
  () => import("./admin/CasesAdmin"),
  () => import("./admin/EcgAdmin"),
  () => import("./admin/FeedbackAdmin"),
  () => import("./admin/ProposalsAdmin"),
  () => import("./pages/ProposePage"),
  () => import("./pages/TeamPage"),
  () => import("./admin/ImportAdmin"),
  () => import("./admin/InvitesAdmin"),
  () => import("./admin/PromosAdmin"),
  () => import("./admin/QuestionEditor"),
  () => import("./admin/QuestionsAdmin"),
  () => import("./admin/ReportsAdmin"),
  () => import("./admin/SheetsAdmin"),
  () => import("./admin/TagsAdmin"),
  () => import("./admin/UsersAdmin"),
  () => import("./pages/AchievementsPage"),
  () => import("./pages/AncragePage"),
  () => import("./pages/ArticlePage"),
  () => import("./pages/CasesPage"),
  () => import("./pages/DuelPlayPage"),
  () => import("./pages/DuelsPage"),
  () => import("./pages/EcgAtlasPage"),
  () => import("./pages/FeedbackPage"),
  () => import("./pages/SurveyPage"),
  () => import("./pages/FlashcardsPage"),
  () => import("./pages/GramGamePage"),
  () => import("./pages/LeaderboardPage"),
  () => import("./pages/ParcoursPage"),
  () => import("./pages/PartielsPage"),
  () => import("./pages/PlayerPage"),
  () => import("./pages/ProgressPage"),
  () => import("./pages/HistoAtlasPage"),
  () => import("./pages/HistoDigPage"),
  () => import("./pages/ImagerieAtlasPage"),
  () => import("./pages/ChimieTherapeutiquePage"),
  () => import("./pages/RadioAtlasPage"),
  () => import("./pages/RanksPage"),
  () => import("./pages/ReadinessPage"),
  () => import("./pages/RecapPage"),
  () => import("./pages/SheetsPage"),
  () => import("./pages/ShopPage"),
  () => import("./pages/SupportPage"),
  () => import("./pages/ToolsPage"),
  () => import("./pages/VocabPage"),
  () => import("./pages/AgendaPage"),
];
function usePreloadPages() {
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = (cb: () => void) => (w.requestIdleCallback ? w.requestIdleCallback(cb, { timeout: 4000 }) : window.setTimeout(cb, 1500));
    const t = window.setTimeout(() => idle(() => { PAGES.forEach((load) => { load().catch(() => undefined); }); }), 1500);
    return () => window.clearTimeout(t);
  }, []);
}

// Couleurs, logo et nom du site selon la filière (09/12) : sur toutes les pages, inscription comprise.
function FiliereTheme() {
  const { session, profile, loading } = useAuth();
  useApplyFiliere(session ? profile : null);
  useEffect(() => { if (!loading) hideSplash(); }, [loading]);
  return null;
}

function Gate() {
  const { loading, session, profile } = useAuth();
  if (loading) return null; // l'écran de chargement animé de index.html reste affiché (src/lib/splash.ts)
  if (!session) return <LoginPage />;
  return profile?.must_change_password ? <FirstPasswordPage /> : <Outlet />;
}

function EditorOnly() {
  const { canEdit } = useAuth();
  return canEdit ? <Outlet /> : <Navigate to="/" replace />;
}

function AdminOnly() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Navigate to="/admin" replace />;
}

function NotConfigured() {
  return (
    <div className="login">
      <div className="card login-card">
        <h2>Configuration manquante</h2>
        <p className="muted">
          Les variables <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> ne sont pas définies.
          Voir le README, section « Mise en ligne ».
        </p>
      </div>
    </div>
  );
}

export function App() {
  usePreloadPages();
  if (!isConfigured) { hideSplash(); return <NotConfigured />; }
  return (
    <AuthProvider>
      <FiliereTheme />
      <BrowserRouter>
        <Routes>
          <Route path="rejoindre/:code" element={<SignupPage />} />
          <Route element={<Gate />}>
            {/* Revoir dans le cours : page seule, ouverte dans un nouvel onglet depuis la correction (16/12). */}
            <Route path="cours/qcm/:id" element={<Suspense fallback={<Spinner />}><CourseLookupPage /></Suspense>} />
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              {/* Pass de combat : la voie gratuite est ouverte à tous, Mode Hess compris. */}
              <Route path="parcours" element={<ParcoursPage />} />
              {/* Réservé aux adhérents : en Mode Hess, ces pages affichent HessLock (src/components/Hess.tsx). */}
              <Route element={<HessGate />}>
                <Route path="rangs" element={<RanksPage />} />
                <Route path="boutique" element={<ShopPage />} />
                <Route path="classement" element={<LeaderboardPage />} />
                <Route path="duels" element={<DuelsPage />} />
                <Route path="duel/:code" element={<DuelPlayPage />} />
                <Route path="ancrage" element={<AncragePage />} />
                <Route path="flashcards" element={<FlashcardsPage />} />
                <Route path="outils" element={<ToolsPage />} />
                <Route path="outils/ecg" element={<EcgAtlasPage />} />
                <Route path="outils/vocabulaire" element={<VocabPage />} />
                <Route path="outils/gram" element={<GramGamePage />} />
                <Route path="outils/radio" element={<RadioAtlasPage />} />
                <Route path="outils/histologie" element={<HistoAtlasPage />} />
                <Route path="outils/histologie-dig" element={<HistoDigPage />} />
                <Route path="outils/imagerie" element={<ImagerieAtlasPage />} />
                <Route path="outils/chimie-therapeutique" element={<ChimieTherapeutiquePage />} />
                <Route path="outils/chimie-therapeutique/antibiotiques" element={<ChimieAntibiotiquesPage />} />
                <Route path="lecture/:caseId" element={<ArticlePage />} />
                <Route path="dossiers" element={<CasesPage />} />
              </Route>
              {/* Partiels de novembre 2026 : ouverts à tous, Mode Hess compris (correction des profs). */}
              <Route path="partiels" element={<PartielsPage />} />
              <Route path="partiels/:id/:mode" element={<PartielsPage />} />
              <Route path="pret" element={<ReadinessPage />} />
              <Route path="progression" element={<ProgressPage />} />
              <Route path="succes" element={<AchievementsPage />} />
              <Route path="joueur/:id" element={<PlayerPage />} />
              <Route path="recap" element={<RecapPage />} />
              <Route path="libre" element={<StudyPage />} />
              <Route path="colle" element={<Navigate to="/libre?examen=1" replace />} />
              <Route path="fiches" element={<SheetsPage />} />
              <Route path="fiches/:id" element={<SheetView />} />
              <Route path="moi" element={<MePage />} />
              <Route path="agenda" element={<AgendaPage />} />
              <Route path="mot-de-passe" element={<PasswordPage />} />
              <Route path="soutenir" element={<SupportPage />} />
              <Route path="retours" element={<FeedbackPage />} />
              <Route path="proposer" element={<ProposePage />} />
              <Route path="equipe" element={<TeamPage />} />
              <Route path="avis" element={<SurveyPage />} />
              <Route element={<EditorOnly />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<QuestionsAdmin />} />
                  <Route path="qcm/:id" element={<QuestionEditor />} />
                  <Route path="signalements" element={<ReportsAdmin />} />
                  <Route path="retours" element={<FeedbackAdmin />} />
                  <Route path="propositions" element={<ProposalsAdmin />} />
                  <Route path="questionnaire" element={<SurveyAdmin />} />
                  <Route path="import" element={<ImportAdmin />} />
                  <Route path="dossiers" element={<CasesAdmin />} />
                  <Route path="tags" element={<TagsAdmin />} />
                  <Route path="banques" element={<BanksAdmin />} />
                  <Route path="fiches" element={<SheetsAdmin />} />
                  <Route path="ecg" element={<EcgAdmin />} />
                  <Route element={<AdminOnly />}>
                    <Route path="comptes" element={<UsersAdmin />} />
                    <Route path="promos" element={<PromosAdmin />} />
                    <Route path="invitations" element={<InvitesAdmin />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
