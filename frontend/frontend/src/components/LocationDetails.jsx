import { useNavigate } from "react-router-dom";
import { X, Milestone, Home, Building2, ArrowRight } from "lucide-react";
import { riskColor } from "@/lib/risk";
import { useApp } from "@/context/AppContext";

export default function LocationDetails({ location, onClose }) {
  const navigate = useNavigate();
  const { setSelectedLocationId } = useApp();
  if (!location) return null;
  const color = riskColor(location.riskLevel);

  const goAnalysis = () => {
    setSelectedLocationId(location.id);
    navigate("/risk-analysis");
  };

  return (
    <div className="glass rounded-2xl p-5 w-[335px] max-w-[calc(100vw-2rem)] shadow-2xl animate-fade-up" data-testid="location-details-panel">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">
          {location.region} India • {location.elevationM}m
        </span>
        <button onClick={onClose} className="text-slate-400 hover:text-white" data-testid="location-details-close">
          <X className="h-5 w-5" />
        </button>
      </div>

      <h3 className="font-display text-xl font-bold text-white mt-1.5">
        {location.name}, {location.state}
      </h3>
      <div className="text-xs text-slate-400 mt-0.5">{location.geologicalZone}</div>

      <div className="mt-3 flex items-center justify-between">
        <span className="inline-flex rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: color }}>
          {location.riskLevel} Risk
        </span>
        <span className="font-display text-2xl font-extrabold text-white">
          {location.riskScore} <span className="text-sm text-slate-400">/ 100</span>
        </span>
      </div>

      <div className="mt-2 h-2 rounded-full bg-slate-700/50 overflow-hidden">
        <div className="h-full rounded-full grow-bar" style={{ width: `${location.riskScore}%`, backgroundColor: color }} />
      </div>

      {/* Top 3 Contributing Factors */}
      <div className="mt-4 pt-3 border-t border-blue-900/30">
        <div className="text-xs font-semibold text-slate-200 mb-2">Top Contributing Factors</div>
        <div className="space-y-2">
          {location.factors.slice(0, 3).map((f) => (
            <div key={f.key}>
              <div className="flex justify-between text-[11px] mb-0.5">
                <span className="text-slate-300">{f.shortLabel} ({f.rawDisplay})</span>
                <span className="font-mono font-bold text-white">+{f.points} pts ({f.sharePct}%)</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${f.sharePct}%`, backgroundColor: f.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-blue-900/30 grid grid-cols-3 gap-2 text-center">
        {[
          { icon: Milestone, label: "Roads", value: location.roads },
          { icon: Home, label: "Villages", value: location.villages },
          { icon: Building2, label: "Infra", value: location.infrastructure },
        ].map((it) => {
          const Icon = it.icon;
          return (
            <div key={it.label}>
              <Icon className="h-4 w-4 mx-auto text-slate-300" />
              <div className="text-[10px] text-slate-400 mt-1">{it.label}</div>
              <div className="font-display text-base font-bold text-white">{it.value}</div>
            </div>
          );
        })}
      </div>

      <button
        onClick={goAnalysis}
        data-testid="location-view-analysis-btn"
        className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 text-sm transition-colors"
      >
        Inspect Contributing Factors <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
