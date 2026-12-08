import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, MapPin, Bell, BarChart3, FileText,
  ClipboardList, Layers, Clock, Settings, Power, X, Database, Shield,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Pan-India Map", path: "/map", icon: MapPin },
  { name: "Risk & Factors", path: "/risk-analysis", icon: BarChart3 },
  { name: "Dataset & Satellite", path: "/dataset", icon: Database },
  { name: "Alerts", path: "/alerts", icon: Bell, comingSoon: true },
  { name: "Field Reports", path: "/field-reports", icon: FileText },
  { name: "Report Activity", path: "/report-activity", icon: ClipboardList },
  { name: "Data Layers", path: "/data-layers", icon: Layers },
  { name: "History", path: "/history", icon: Clock },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const content = (
    <div className="flex h-full flex-col bg-[#0b1326]/95 backdrop-blur-xl border-r border-blue-900/30 w-64">
      {/* Branding */}
      <div className="px-4 pt-5 pb-4 relative border-b border-blue-900/25">
        <div className="flex items-center justify-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-400/30">
            <Shield className="h-5 w-5 text-cyan-300" />
          </span>
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300 bg-clip-text text-transparent tracking-tight font-display">
            BhuKavach AI
          </h1>
        </div>
        <div className="text-center text-[10px] text-slate-300 mt-2 tracking-wide font-medium">
          Pan-India Landslide Intelligence
        </div>
        <div className="text-center text-[9px] text-slate-500 tracking-wider mt-0.5">
          North • NE • East • West • South
        </div>
        <button onClick={onClose} className="lg:hidden absolute right-3 top-4 text-slate-400" data-testid="sidebar-close-btn">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
        {NAV.map((item) => {
          const Icon = item.icon;

          if (item.comingSoon) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                data-testid="sidebar-nav-alerts"
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 border ${
                    isActive
                      ? "bg-red-600/25 text-red-100 border-red-500 shadow-[0_6px_20px_rgba(239,68,68,0.28)]"
                      : "bg-red-500/10 text-red-300 border-red-500/35 hover:bg-red-500/20 hover:text-red-100"
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-5 w-5 shrink-0 text-red-400" />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-red-500/30 text-red-100 border border-red-400/40">
                  Will be added soon
                </span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              data-testid={`sidebar-nav-${item.name.toLowerCase().replace(/ /g, "-")}`}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-[0_6px_20px_rgba(37,99,235,0.45)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="px-3 pb-5 pt-2 border-t border-blue-900/30">
        <button
          onClick={handleLogout}
          data-testid="sidebar-logout-btn"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-red-500/10 transition-all"
        >
          <Power className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40">{content}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="absolute inset-y-0 left-0 animate-fade-up">{content}</div>
        </div>
      )}
    </>
  );
}
