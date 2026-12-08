import { useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { LOCATIONS, HISTORICAL_EVENTS, getLocation } from "@/data/locations";
import { riskColor } from "@/lib/risk";

const MONTHLY = [
  { month: "Jan", events: 6 }, { month: "Feb", events: 9 }, { month: "Mar", events: 14 },
  { month: "Apr", events: 22 }, { month: "May", events: 38 }, { month: "Jun", events: 64 },
  { month: "Jul", events: 98 }, { month: "Aug", events: 91 }, { month: "Sep", events: 52 },
  { month: "Oct", events: 34 }, { month: "Nov", events: 18 }, { month: "Dec", events: 8 },
];

export default function History() {
  const [locId, setLocId] = useState(LOCATIONS[0]?.id || "kerala-wayanad");
  const loc = getLocation(locId);
  const color = riskColor(loc.riskLevel);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-slate-400 text-sm">Select Indian district:</span>
        <select
          value={loc.id}
          onChange={(e) => setLocId(e.target.value)}
          data-testid="history-location-select"
          className="glass rounded-xl px-4 py-2.5 bg-transparent outline-none text-white text-sm"
        >
          {LOCATIONS.map((l) => (
            <option key={l.id} className="bg-slate-900" value={l.id}>
              {l.name}, {l.state} ({l.region})
            </option>
          ))}
        </select>
      </div>

      <div className="glass rounded-2xl p-6 animate-fade-up">
        <h3 className="font-display text-xl font-bold text-white mb-1">
          Risk Score Trend — {loc.name}, {loc.state}
        </h3>
        <p className="text-slate-400 text-sm mb-4">Recent susceptibility score progression</p>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={loc.history} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }} />
              <Line type="monotone" dataKey="score" stroke={color} strokeWidth={3} dot={{ r: 4, fill: color }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 animate-fade-up">
        <h3 className="font-display text-xl font-bold text-white mb-1">Monthly Landslide Frequency (Pan-India)</h3>
        <p className="text-slate-400 text-sm mb-4">
          Combined SW Monsoon (Himalayas, NE, Western Ghats) &amp; NE Monsoon (Tamil Nadu, AP, Kerala) seasonality — {HISTORICAL_EVENTS.length} major documented events in dataset
        </p>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip cursor={{ fill: "rgba(59,130,246,0.08)" }} contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }} />
              <Bar dataKey="events" fill="#3B82F6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
