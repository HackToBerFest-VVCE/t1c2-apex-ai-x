import { toast } from "sonner";
import { User, Bell, Map as MapIcon, Sliders } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DATASET_META } from "@/data/locations";

function Toggle({ on, onClick, testId }) {
  return (
    <button onClick={onClick} data-testid={testId} className={`relative h-7 w-12 rounded-full transition-colors shrink-0 ${on ? "bg-blue-600" : "bg-slate-600"}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`} />
    </button>
  );
}

export default function Settings() {
  const { user, settings, toggleSetting } = useApp();

  const rows = [
    { key: "fieldReportNotifications", label: "Field report verification", desc: "Notify when citizen or officer field reports are verified" },
    { key: "autoRefresh", label: "Auto refresh telemetry", desc: "Automatically synchronize Pan-India station observations" },
    { key: "darkMode", label: "Command-center dark theme", desc: "High-contrast dark geospatial interface" },
  ];

  const onToggle = (k, label) => {
    toggleSetting(k);
    toast.success(`${label} ${settings[k] ? "disabled" : "enabled"}`);
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-4xl space-y-6">
      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="flex items-center gap-2 mb-5"><User className="h-5 w-5 text-blue-400" /><h3 className="font-display text-lg font-semibold text-white">Profile</h3></div>
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white font-bold font-display text-2xl">{user?.initial}</span>
          <div className="grid sm:grid-cols-2 gap-4 flex-1">
            <div><div className="text-xs text-slate-400">Name</div><div className="text-white font-medium">{user?.name}</div></div>
            <div><div className="text-xs text-slate-400">Role</div><div className="text-white font-medium">{user?.role}</div></div>
            <div><div className="text-xs text-slate-400">Username</div><div className="text-white font-medium">{user?.username}</div></div>
            <div><div className="text-xs text-slate-400">Coverage</div><div className="text-white font-medium">Pan-India (North, NE, East, West, South)</div></div>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-red-400" /><h3 className="font-display text-lg font-semibold text-white">Alerts &amp; Preferences</h3></div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-500/20 text-red-200 border border-red-500/40">
            Alerts: Will be added soon
          </span>
        </div>
        <div className="divide-y divide-blue-900/30">
          {rows.map((r) => (
            <div key={r.key} className="flex items-center justify-between py-4">
              <div><div className="text-white font-medium">{r.label}</div><div className="text-sm text-slate-400">{r.desc}</div></div>
              <Toggle on={settings[r.key]} onClick={() => onToggle(r.key, r.label)} testId={`settings-toggle-${r.key}`} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4"><MapIcon className="h-5 w-5 text-blue-400" /><h3 className="font-display text-lg font-semibold text-white">Map Preferences</h3></div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="text-slate-300">Default base map</span><span className="text-white font-medium">Satellite Imagery</span></div>
            <div className="flex items-center justify-between"><span className="text-slate-300">Default extent</span><span className="text-white font-medium">All India ({DATASET_META.totalDistricts} Districts)</span></div>
            <div className="flex items-center justify-between"><span className="text-slate-300">Default zoom</span><span className="text-white font-medium">Level 5</span></div>
          </div>
        </div>
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4"><Sliders className="h-5 w-5 text-blue-400" /><h3 className="font-display text-lg font-semibold text-white">System Engine</h3></div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="text-slate-300">Platform</span><span className="text-white font-medium">BhuKavach AI v2.0</span></div>
            <div className="flex items-center justify-between"><span className="text-slate-300">Data source</span><span className="text-cyan-300 font-medium">Local Synthetic Dataset</span></div>
            <div className="flex items-center justify-between"><span className="text-slate-300">Telemetry rows</span><span className="text-emerald-400 font-medium">{DATASET_META.totalObservations.toLocaleString()} Active</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
