import { NavLink, Outlet } from "react-router-dom";

const TABS: [string, string][] = [
  ["/admin", "QCM"],
  ["/admin/import", "Importer"],
  ["/admin/tags", "Tags"],
  ["/admin/banques", "Banques"],
  ["/admin/comptes", "Comptes"],
];

export function AdminLayout() {
  return (
    <>
      <h1 className="page-title">Administration</h1>
      <nav className="tabs">
        {TABS.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
      </nav>
      <Outlet />
    </>
  );
}
