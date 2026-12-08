import { Bell, Clock, Radio, MessageSquareWarning, Smartphone, ShieldAlert, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PLANNED_CHANNELS = [
  {
    icon: Smartphone,
    title: "CAP / NDMA SMS & Push Sirens",
    desc: "Automated multi-lingual emergency SMS & mobile push sirens when a district crosses the 78+ Extreme Risk threshold.",
  },
  {
    icon: Radio,
    title: "IMD Doppler & Rain-Gauge Webhooks",
    desc: "Real-time cloudburst trigger thresholds linked directly to district disaster response rooms (DDMA).",
  },
  {
    icon: MessageSquareWarning,
    title: "Highway & Ghat Closure Broadcasts",
    desc: "Automated corridor alerts for Konkan, Wayanad, NH-44 Ramban, NH-10 Sikkim, and Char Dham routes.",
  },
];

export default function Alerts() {
  const navigate = useNavigate();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-5xl space-y-6">
      {/* Red Hero Card with Bell icon saying "Will be added soon" */}
      <div className="rounded-2xl border border-red-500/45 bg-gradient-to-br from-red-950/60 via-[#1a0d16] to-slate-900/90 p-7 sm:p-9 shadow-[0_0_40px_rgba(239,68,68,0.18)] animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-red-500/20 border border-red-500/50">
            <Bell className="h-8 w-8 text-red-400 animate-bounce" />
          </div>
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/25 border border-red-400/50 text-red-200 text-xs font-bold uppercase tracking-wider mb-3">
              <Clock className="h-3.5 w-3.5" />
              Will be added soon
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Real-Time Alert Dispatch System — Will be added soon
            </h2>
            <p className="text-slate-300 mt-2 leading-relaxed text-sm sm:text-base">
              The live multi-channel landslide alert engine (SMS, sirens, CAP feeds, and emergency dispatch) is currently
              scheduled for the next release of <strong className="text-white">BhuKavach AI</strong>. In the meantime, you can
              inspect live district risk scores, contributing factors, and regional hazard maps across all of India.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => navigate("/risk-analysis")}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold px-5 py-2.5 text-sm transition"
          >
            Inspect Contributing Factors <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate("/map")}
            className="inline-flex items-center gap-2 rounded-xl glass hover:bg-white/10 text-slate-200 font-semibold px-5 py-2.5 text-sm transition"
          >
            Open Pan-India Hazard Map
          </button>
        </div>
      </div>

      {/* Planned Capabilities Roadmap */}
      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="h-5 w-5 text-red-400" />
          <h3 className="font-display text-lg font-bold text-white">Upcoming Alert Capabilities</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANNED_CHANNELS.map((ch) => {
            const Icon = ch.icon;
            return (
              <div key={ch.title} className="rounded-xl bg-slate-900/70 border border-red-500/20 p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-red-500/15">
                    <Icon className="h-5 w-5 text-red-400" />
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-200 border border-red-500/30">
                    Soon
                  </span>
                </div>
                <div className="font-semibold text-white text-sm">{ch.title}</div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{ch.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
