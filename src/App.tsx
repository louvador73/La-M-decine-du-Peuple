import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AdminLayout } from "./admin/AdminLayout";
import { BanksAdmin } from "./admin/BanksAdmin";
import { CasesAdmin } from "./admin/CasesAdmin";
import { ImportAdmin } from "./admin/ImportAdmin";
import { InvitesAdmin } from "./admin/InvitesAdmin";
import { QuestionEditor } from "./admin/QuestionEditor";
import { PromosAdmin } from "./admin/PromosAdmin";
import { QuestionsAdmin } from "./admin/QuestionsAdmin";
import { SheetsAdmin } from "./admin/SheetsAdmin";
import { FeedbackAdmin } from "./admin/FeedbackAdmin";
import { ReportsAdmin } from "./admin/ReportsAdmin";
import { EcgAdmin } from "./admin/EcgAdmin";
import { TagsAdmin } from "./admin/TagsAdmin";
import { UsersAdmin } from "./admin/UsersAdmin";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import { Layout } from "./components/Layout";
import { Spinner } from "./components/ui";
import { isConfigured } from "./lib/supabase";
import { FlashcardsPage } from "./pages/FlashcardsPage";
import { AncragePage } from "./pages/AncragePage";
import { EcgAtlasPage } from "./pages/EcgAtlasPage";
import { VocabPage } from "./pages/VocabPage";
import { GramGamePage } from "./pages/GramGamePage";
// Lecteur d'article chargé à part : pdf.js est lourd et ne sert qu'aux TD.
const RadioAtlasPage = lazy(() => import("./pages/RadioAtlasPage").then((m) => ({ default: m.RadioAtlasPage })));
const ArticlePage = lazy(() => import("./pages/ArticlePage").then((m) => ({ default: m.ArticlePage })));
import { ToolsPage } from "./pages/ToolsPage";
import { CasesPage } from "./pages/CasesPage";
import { HomePage } from "./pages/HomePage";
import { ParcoursPage } from "./pages/ParcoursPage";
import { DuelPlayPage } from "./pages/DuelPlayPage";
import { DuelsPage } from "./pages/DuelsPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { ProgressPage } from "./pages/ProgressPage";
import { RanksPage } from "./pages/RanksPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { PlayerPage } from "./pages/PlayerPage";
import { RecapPage } from "./pages/RecapPage";
import { LoginPage } from "./pages/LoginPage";
import { FirstPasswordPage, PasswordPage } from "./pages/PasswordPage";
import { SheetsPage, SheetView } from "./pages/SheetsPage";
import { ShopPage } from "./pages/ShopPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { SupportPage } from "./pages/SupportPage";
import { SignupPage } from "./pages/SignupPage";
import { StudyPage } from "./pages/StudyPage";

function Gate() {
  const { loading, session, profile } = useAuth();
  if (loading) return <div className="wrap"><Spinner /></div>;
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
  if (!isConfigured) return <NotConfigured />;
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="rejoindre/:code" element={<SignupPage />} />
          <Route element={<Gate />}>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="parcours" element={<ParcoursPage />} />
              <Route path="progression" element={<ProgressPage />} />
              <Route path="rangs" element={<RanksPage />} />
              <Route path="succes" element={<AchievementsPage />} />
              <Route path="joueur/:id" element={<PlayerPage />} />
              <Route path="recap" element={<RecapPage />} />
              <Route path="boutique" element={<ShopPage />} />
              <Route path="classement" element={<LeaderboardPage />} />
              <Route path="duels" element={<DuelsPage />} />
              <Route path="duel/:code" element={<DuelPlayPage />} />
              <Route path="libre" element={<StudyPage />} />
              <Route path="colle" element={<Navigate to="/libre?examen=1" replace />} />
              <Route path="ancrage" element={<AncragePage />} />
              <Route path="flashcards" element={<FlashcardsPage />} />
              <Route path="outils" element={<ToolsPage />} />
              <Route path="outils/ecg" element={<EcgAtlasPage />} />
              <Route path="outils/vocabulaire" element={<VocabPage />} />
              <Route path="outils/gram" element={<GramGamePage />} />
              <Route path="outils/radio" element={<Suspense fallback={<Spinner />}><RadioAtlasPage /></Suspense>} />
              <Route path="lecture/:caseId" element={<Suspense fallback={<Spinner />}><ArticlePage /></Suspense>} />
              <Route path="dossiers" element={<CasesPage />} />
              <Route path="fiches" element={<SheetsPage />} />
              <Route path="fiches/:id" element={<SheetView />} />
              <Route path="mot-de-passe" element={<PasswordPage />} />
              <Route path="soutenir" element={<SupportPage />} />
              <Route path="retours" element={<FeedbackPage />} />
              <Route element={<EditorOnly />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<QuestionsAdmin />} />
                  <Route path="qcm/:id" element={<QuestionEditor />} />
                  <Route path="signalements" element={<ReportsAdmin />} />
                  <Route path="retours" element={<FeedbackAdmin />} />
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
