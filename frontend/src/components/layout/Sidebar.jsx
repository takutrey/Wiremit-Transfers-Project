import { NavLink } from "react-router-dom";
import {
  ArrowLeftRight,
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  Users,
} from "lucide-react";

export const SWAGGER_URL =
  import.meta.env.VITE_SWAGGER_URL || "http://localhost:5000/api-docs";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transfers", label: "Transfers", icon: ArrowLeftRight },
  { to: "/recipients", label: "Recipients", icon: Users },
];

const base =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <span className="text-lg font-bold tracking-tight">Wiremit</span>
          <span className="ml-2 text-sm text-ink-soft">Transfers</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `${base} ${isActive ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-slate-50 hover:text-ink"}`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
