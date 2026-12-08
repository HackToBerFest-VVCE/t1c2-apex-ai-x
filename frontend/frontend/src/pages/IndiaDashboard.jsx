import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, Flame, ShieldAlert, Home, Shield, MapPin, TrendingUp,
  Search, ArrowUpRight, Layers, CloudRain, Activity, Compass,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import DonutChart from "@/components/DonutChart";
import DataDisclaimer from "@/components/DataDisclaimer";
import { LOCATIONS, REGIONS, DATASET_META } from "@/data/locations";
import { riskColor, FACTOR_CONFIG } from "@/lib/risk";
import { useApp } from "@/context/AppContext";

const REGION_META = {
  All: { subtitle: "All 5 Macro-Regions (24 States/UTs)" },
  North: { subtitle: "Uttarakhand, Himachal, J&K, Ladakh" },
  Northeast: { subtitle: "8 Northeastern States & Sikkim" },
  East: { subtitle: "Darjeeling Hills, Odisha, Jharkhand" },
  West: { subtitle: "Maharashtra Sahyadri, Goa, Gujarat" },
  South: { subtitle: "Kerala, Karnataka, TN Nilgiris, AP, Telangana" },
};

export default function IndiaDashboard() {
  const navigate = useNavigate();
  const { setSelectedLocationId, selectedRegion, setSelectedRegion } = useApp();
  const [selectedState, setSelectedState] = useState("ALL");
  const [selectedRiskLevel, setSelectedRiskLevel] = useState("ALL");
  const [search, setSearch] = useState("");

  const regionLocations = useMemo(() => {
    if (selectedRegion === "All") return LOCATIONS;
    return LOCATIONS.filter((l) => l.region === selectedRegion);
  }, [selectedRegion]);

  const states = useMemo(
    () => ["ALL", ...Array.from(new Set(regionLocations.map((d) => d.state))).sort()],
    [regionLocations]
  );

  const filteredDistricts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return regionLocations.filter((d) => {
      const stateMatch = selectedState === "ALL" || d.state === selectedState;
      const riskMatch = selectedRiskLevel === "ALL" || d.riskLevel === selectedRiskLevel;
      const searchMatch =
        !q || `${d.name} ${d.state} ${d.region} ${d.geologicalZone} ${d.dominantFactor}`.toLowerCase().includes(q);
      return stateMatch && riskMatch && searchMatch;
    });
  }, [regionLocations, selectedState, selectedRiskLevel, search]);

  const counts = useMemo(() => {
    const map = { Extreme: 0, "Very High": 0, High: 0, Moderate: 0, Low: 0 };
    regionLocations.forEach((d) => {
      map[d.riskLevel] = (map[d.riskLevel] || 0) + 1;
    });
    return map;
  }, [regionLocations]);

  const donutData = [
    { name: "Extreme", value: counts.Extreme },
    { name: "Very High", value: counts["Very High"] },
    { name: "High", value: counts.High },
    { name: "Moderate", value: counts.Moderate },
    { name: "Low", value: counts.Low },
  ].filter((d) => d.value > 0);

  // Regional comparison chart across all 5 macro-regions
  const regionComparison = useMemo(() => {
    return ["North", "Northeast", "West", "South", "East"].map((r) => {
      const items = LOCATIONS.filter((l) => l.region === r);
      const avgScore = items.length ? items.reduce((s, x) => s + x.riskScore, 0) / items.length : 0;
      const severe = items.filter((x) => x.riskLevel === "Extreme" || x.riskLevel === "Very High").length;
      return {
        region: r,
        avgScore: Number(avgScore.toFixed(1)),
        districts: items.length,
        severe,
        color: avgScore >= 60 ? "#F97316" : avgScore >= 50 ? "#FB923C" : "#FACC15",
      };
    });
  }, []);

  // Average factor point contribution in selected region
  const avgFactorContributions = useMemo(() => {
    const len = regionLocations.length || 1;
    return FACTOR_CONFIG.map((cfg) => {
      const avgPts =
        regionLocations.reduce((acc, loc) => {
          const f = loc.factors.find((x) => x.key === cfg.key);
          return acc + (f ? f.points : 0);
        }, 0) / len;
      return {
        ...cfg,
        avgPoints: Number(avgPts.toFixed(2)),
      };
    }).sort((a, b) => b.avgPoints - a.avgPoints);
  }, [regionLocations]);

  const topDistricts = useMemo(
    () => [...regionLocations].sort((a, b) => b.riskScore - a.riskScore).slice(0, 8),
    [regionLocations]
  );

  const openDistrictAnalysis = (loc) => {
    setSelectedLocationId(loc.id);
    navigate("/risk-analysis");
  };

  const STATS = [
    { level: "Extreme", label: "Extreme Risk", value: counts.Extreme, unit: "Score ≥ 78", icon: Flame, color: "#EF4444" },
    { level: "Very High", label: "Very High Risk", value: counts["Very High"], unit: "Score 63–77", icon: ShieldAlert, color: "#F97316" },
    { level: "High", label: "High Risk", value: counts.High, unit: "Score 47–62", icon: AlertTriangle, color: "#FB923C" },
    { level: "Moderate", label: "Moderate / Low", value: counts.Moderate + counts.Low, unit: "Score < 47", icon: Shield, color: "#4ADE80" },
    {
      level: "TOTAL",
      label: "Districts Monitored",
      value: regionLocations.length,
      unit: `${states.length - 1} States/UTs`,
      icon: MapPin,
      color: "#38BDF8",
    },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <DataDisclaimer />

      {/* Region Tabs */}
      <div className="glass rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-300 font-semibold">
            <Compass className="h-4 w-4" /> Pan-India Hazard Zone Filter
          </div>
          <div className="text-sm text-slate-300 mt-0.5">{REGION_META[selectedRegion]?.subtitle}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => {
                setSelectedRegion(r);
                setSelectedState("ALL");
              }}
              data-testid={`region-tab-${r.toLowerCase()}`}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                selectedRegion === r
                  ? "bg-blue-600 text-white shadow-[0_4px_16px_rgba(37,99,235,0.45)]"
                  : "bg-slate-800/60 text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              {r === "All" ? `All India (${LOCATIONS.length})` : `${r} (${LOCATIONS.filter((l) => l.region === r).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {STATS.map((s, i) => {
          const Icon = s.icon;
          const active = selectedRiskLevel === s.level;
          return (
            <div
              key={s.label}
              data-testid={`stat-card-${s.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              onClick={() => s.level !== "TOTAL" && setSelectedRiskLevel(active ? "ALL" : s.level)}
              className={`glass glass-hover rounded-2xl p-5 animate-fade-up cursor-pointer ${
                active ? "ring-2 ring-blue-400" : ""
              }`}
              style={{ animationDelay: `${i * 50}ms`, boxShadow: `inset 0 0 0 1px ${s.color}25` }}
            >
              <div className="text-xs sm:text-sm font-semibold text-slate-200">{s.label}</div>
              <div className="flex items-center gap-3 mt-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl shrink-0" style={{ backgroundColor: `${s.color}20` }}>
                  <Icon className="h-6 w-6" style={{ color: s.color }} />
                </span>
                <div>
                  <div className="font-display text-3xl font-extrabold leading-none" style={{ color: s.color }}>
                    {s.value}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{s.unit}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3-Panel Analytics Row: Donut + Regional Comparison + Average Factor Drivers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Donut */}
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <h2 className="font-display text-lg font-bold text-white mb-4">Risk Classification Split</h2>
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-full sm:w-1/2">
              <DonutChart data={donutData} total={regionLocations.length} />
            </div>
            <div className="w-full sm:w-1/2 space-y-2.5">
              {donutData.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: riskColor(d.name) }} />
                    <span className="text-slate-200">{d.name}</span>
                  </div>
                  <span className="font-display font-bold text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pan-India Macro-Region Risk Comparison */}
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-white">Pan-India Regional Risk</h2>
            <span className="text-xs text-slate-400">Avg Risk Score</span>
          </div>
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionComparison} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="region" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 80]} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }}
                  formatter={(v, _, p) => [`${v} / 100 (${p.payload.districts} districts)`, "Avg Risk"]}
                />
                <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                  {regionComparison.map((entry) => (
                    <Cell key={entry.region} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Contributing Factor Points */}
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-white">Mean Factor Attribution</h2>
            <button
              onClick={() => navigate("/risk-analysis")}
              className="text-xs text-cyan-300 hover:text-cyan-200 font-semibold flex items-center gap-1"
            >
              Simulator <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {avgFactorContributions.map((f) => (
              <div key={f.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-200 font-medium">{f.label}</span>
                  <span className="font-mono font-bold text-white">+{f.avgPoints} pts <span className="text-slate-400">({f.weightPct}% wt)</span></span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, (f.avgPoints / 28) * 100)}%`, backgroundColor: f.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top High-Risk Districts */}
      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-red-400" />
            Highest-Risk Districts ({selectedRegion === "All" ? "Pan-India" : selectedRegion})
          </h2>
          <span className="text-xs text-slate-400">Click any district to inspect factor breakdown</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {topDistricts.map((d) => {
            const c = riskColor(d.riskLevel);
            const top2 = d.factors.slice(0, 2);
            return (
              <button
                key={d.id}
                onClick={() => openDistrictAnalysis(d)}
                className="text-left p-4 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-blue-900/30 transition-all group"
                style={{ borderLeft: `4px solid ${c}` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate group-hover:text-cyan-300 transition">{d.name}</div>
                    <div className="text-xs text-slate-400 truncate">{d.state} • {d.region}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-xl font-extrabold" style={{ color: c }}>{d.riskScore}</div>
                    <div className="text-[10px] font-bold uppercase" style={{ color: c }}>{d.riskLevel}</div>
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-1">
                  {top2.map((f) => (
                    <div key={f.key} className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 truncate">{f.shortLabel}</span>
                      <span className="font-mono text-slate-200">+{f.points} pts ({f.sharePct}%)</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Pan-India District Explorer Table */}
      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Pan-India District Risk &amp; Factor Matrix</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing {filteredDistricts.length} of {regionLocations.length} districts ({DATASET_META.totalObservations.toLocaleString()} telemetry observations available in Dataset Hub)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/70 border border-slate-700 rounded-xl">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search district, state, geology..."
                className="bg-transparent text-sm text-white placeholder:text-slate-500 outline-none w-48"
              />
            </div>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="px-3 py-2 bg-slate-900/70 border border-slate-700 rounded-xl text-white text-sm outline-none"
            >
              {states.map((st) => (
                <option key={st} value={st} className="bg-slate-900">
                  {st === "ALL" ? "All States" : st}
                </option>
              ))}
            </select>
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value)}
              className="px-3 py-2 bg-slate-900/70 border border-slate-700 rounded-xl text-white text-sm outline-none"
            >
              <option value="ALL" className="bg-slate-900">All Risk Levels</option>
              <option value="Extreme" className="bg-slate-900">Extreme</option>
              <option value="Very High" className="bg-slate-900">Very High</option>
              <option value="High" className="bg-slate-900">High</option>
              <option value="Moderate" className="bg-slate-900">Moderate</option>
              <option value="Low" className="bg-slate-900">Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[#0d162a] z-10">
              <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                <th className="text-left py-3 px-3">District</th>
                <th className="text-left py-3 px-3">State / Region</th>
                <th className="text-center py-3 px-3">Risk Level</th>
                <th className="text-right py-3 px-3">Score</th>
                <th className="text-left py-3 px-3">Dominant Contributing Factor</th>
                <th className="text-right py-3 px-3">Rain (72h)</th>
                <th className="text-right py-3 px-3">Slope</th>
                <th className="text-right py-3 px-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredDistricts.map((d) => {
                const c = riskColor(d.riskLevel);
                const topFactor = d.factors[0];
                return (
                  <tr
                    key={d.id}
                    onClick={() => openDistrictAnalysis(d)}
                    className="hover:bg-blue-500/10 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-white">
                      <div>{d.name}</div>
                      <div className="text-[11px] text-slate-400">{d.geologicalZone}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      <div>{d.state}</div>
                      <div className="text-[11px] text-cyan-400">{d.region} India</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: `${c}22`, color: c }}
                      >
                        {d.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">{d.riskScore}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-200">{topFactor?.label}</span>
                        <span className="font-mono text-cyan-300">+{topFactor?.points} pts ({topFactor?.sharePct}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 flex overflow-hidden">
                        {d.factors.map((f) => (
                          <div
                            key={f.key}
                            title={`${f.label}: +${f.points} pts (${f.sharePct}%)`}
                            style={{ width: `${f.sharePct}%`, backgroundColor: f.color }}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-300 font-mono">{d.rainfallMm} mm</td>
                    <td className="py-3 px-3 text-right text-slate-300 font-mono">{d.terrainSlopeDeg}°</td>
                    <td className="py-3 px-3 text-right">
                      <span className="text-xs text-blue-400 font-semibold hover:underline">Inspect →</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
