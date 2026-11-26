import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Spinner } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";

const TABS: [string, string][] = [
  ["/admin", "QCM"],
  ["/admin/signalements", "Signalements"],
  ["/admin/retours", "Retours"],
  ["/admin/questionnaire", "Questionnaire"],
  ["/admin/import", "Importer"],
  ["/admin/dossiers", "Dossiers"],
  ["/admin/tags", "Tags"],
  ["/admin/banques", "Banques"],
  ["/admin/fiches", "Fiches"],
  ["/admin/ecg", "ECG"],
];

export function AdminLayout() {
  const { isAdmin } = useAuth();
  // Les comptes sont réservés aux admins ; les rédacteurs ne gèrent que le contenu.
  const tabs: [string, string][] = isAdmin ? [...TABS, ["/admin/promos", "Promos et lots"], ["/admin/invitations", "Invitations"], ["/admin/comptes", "Comptes"]] : TABS;
  return (
    <>
      <h1 className="page-title">Administration</h1>
      <nav className="tabs">
        {tabs.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
      </nav>
      <Suspense fallback={<Spinner />}><Outlet /></Suspense>
    </>
  );
}
