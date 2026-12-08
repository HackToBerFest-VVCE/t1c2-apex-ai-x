import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Bell, Menu, ChevronDown, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DATASET_META } from "@/data/locations";

const META = {
  "/dashboard": {
    title: "Pan-India Risk Dashboard",
    desc: "Landslide susceptibility across North, Northeast, East, West & South India",
  },
  "/map": {
    title: "Pan-India Hazard Map",
    desc: "Interactive geospatial view of 174 landslide-prone districts across 24 states/UTs",
  },
  "/risk-analysis": {
    title: "Factor Attribution & Risk Prediction",
    desc: "Detailed breakdown of contributing environmental & geological factors",
  },
  "/dataset": {
    title: "Dataset & Satellite Repository",
    desc: "Explore 8,352 observation rows, district CSVs, historical events & satellite imagery",
  },
  "/alerts": {
    title: "Alerts & Early Warning",
    desc: "Automated real-time alert dispatch — Will be added soon",
  },
  "/field-reports": {
    title: "Field Reports",
    desc: "Submit and AI-verify ground deformation and rainfall observations",
  },
  "/report-activity": {
    title: "Report Activity",
    desc: "Track citizen & officer field reports across India",
  },
  "/data-layers": {
    title: "Data Layers",
    desc: "Toggle GIS, rainfall, slope, and settlement overlays",
  },
  "/history": {
    title: "Historical Trends",
    desc: "Seasonal trajectories & major documented Indian landslide events",
  },
  "/settings": {
    title: "Settings",
    desc: "Manage profile, telemetry mode, and system preferences",
  },
};

export default function Header({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = META[pathname] || { title: "BhuKavach AI", desc: "" };

  return (
    <header className="sticky top-0 z-30 bg-[#0a1020]/88 backdrop-blur-md border-b border-blue-900/30">
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-3.5">
        <button onClick={onMenu} className="lg:hidden text-slate-300" data-testid="header-menu-btn">
          <Menu className="h-6 w-6" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white truncate" data-testid="page-title">
              {meta.title}
            </h1>
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              <ShieldCheck className="h-3.5 w-3.5" />
              {DATASET_META.totalDistricts} Districts • {DATASET_META.totalObservations.toLocaleString()} Rows
            </span>
          </div>
          {meta.desc && <p className="text-xs sm:text-sm text-slate-400 truncate hidden sm:block">{meta.desc}</p>}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Top Alert Feature Pill in RED with Bell icon saying "Will be added soon" */}
          <button
            onClick={() => {
              toast.info("Alert Dispatch feature will be added soon.");
              navigate("/alerts");
            }}
            data-testid="header-alerts-soon-btn"
            className="flex items-center gap-2 rounded-xl px-3 py-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/50 text-red-200 transition-all shadow-[0_0_18px_rgba(239,68,68,0.2)]"
          >
            <span className="relative flex items-center justify-center">
              <Bell className="h-4 w-4 text-red-400" />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 pulse-dot" />
            </span>
            <span className="text-xs font-semibold text-red-200 hidden sm:inline">Alerts:</span>
            <span className="text-[11px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-red-500/30 text-red-100">
              Will be added soon
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-emerald-400 font-semibold">Pan-India Active</span>
          </div>

          <div className="h-7 w-px bg-blue-900/40 hidden sm:block" />

          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2"
              data-testid="header-user-btn"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white font-bold font-display shadow-md">
                {user?.initial || "S"}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 glass rounded-xl p-2 shadow-2xl z-50" data-testid="header-user-menu">
                <div className="px-3 py-2 border-b border-blue-900/30">
                  <div className="text-sm font-semibold text-white">{user?.name}</div>
                  <div className="text-xs text-slate-400">{user?.role}</div>
                </div>
                <button
                  onClick={logout}
                  className="mt-1 w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-500/10 hover:text-white transition"
                  data-testid="header-logout-btn"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
