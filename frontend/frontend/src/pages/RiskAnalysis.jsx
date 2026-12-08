import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Users, Milestone, Home, Building2, Sliders,
  Mountain, ShieldCheck, Satellite, Sparkles, RotateCcw,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line,
} from "recharts";
import RiskBadge from "@/components/RiskBadge";
import { LOCATIONS, REGIONS, getLocation } from "@/data/locations";
import { computeFactorAttribution, riskColor, severityColor, severityLabel } from "@/lib/risk";
import { useApp } from "@/context/AppContext";

const TABS = ["Contributing Factors", "What-If Simulator", "History & Satellite", "Impact & Mitigation"];

export default function RiskAnalysis() {
  const navigate = useNavigate();
  const { selectedLocationId, setSelectedLocationId } = useApp();
  const [tab, setTab] = useState("Contributing Factors");
  const [regionFilter, setRegionFilter] = useState("All");

  const loc = getLocation(selectedLocationId) || LOCATIONS[0];
  const color = riskColor(loc.riskLevel);

  // Simulator state synced to selected location
  const [sim, setSim] = useState({
    rainfallMm: loc.rainfallMm,
    terrainSlopeDeg: loc.terrainSlopeDeg,
    soilStability: loc.soilStability,
    soilMoisture: loc.soilMoisture,
    seismicIndex: loc.seismicIndex,
    vegetationNdvi: loc.vegetationNdvi,
    roadCutDisturbance: loc.roadCutDisturbance,
  });

  useEffect(() => {
    setSim({
      rainfallMm: loc.rainfallMm,
      terrainSlopeDeg: loc.terrainSlopeDeg,
      soilStability: loc.soilStability,
      soilMoisture: loc.soilMoisture,
      seismicIndex: loc.seismicIndex,
      vegetationNdvi: loc.vegetationNdvi,
      roadCutDisturbance: loc.roadCutDisturbance,
    });
  }, [loc]);

  const simResult = useMemo(() => computeFactorAttribution(sim), [sim]);

  const filteredLocations = useMemo(
    () => (regionFilter === "All" ? LOCATIONS : LOCATIONS.filter((l) => l.region === regionFilter)),
    [regionFilter]
  );

  const radarData = useMemo(
    () =>
      loc.factors.map((f) => ({
        subject: f.shortLabel,
        district: f.normScore,
        panIndiaAvg: 52,
      })),
    [loc]
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & District Picker */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 glass rounded-xl px-4 py-2.5 text-slate-200 hover:text-white"
          data-testid="risk-back-btn"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="flex-1 min-w-[240px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {loc.name}, {loc.state}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {loc.region} India
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {loc.geologicalZone} • Elevation {loc.elevationM} m • {loc.monsoonRegime}
          </p>
        </div>

        <RiskBadge level={loc.riskLevel} size="lg" testId="risk-analysis-badge" />
      </div>

      {/* Region + District Selector Bar */}
      <div className="glass rounded-2xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRegionFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                regionFilter === r ? "bg-blue-600 text-white" : "bg-slate-800/60 text-slate-300 hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <select
          value={loc.id}
          onChange={(e) => setSelectedLocationId(e.target.value)}
          data-testid="risk-district-select"
          className="px-4 py-2 bg-slate-900/80 border border-slate-700 rounded-xl text-white text-sm outline-none min-w-[260px]"
        >
          {filteredLocations.map((l) => (
            <option key={l.id} value={l.id} className="bg-slate-900">
              {l.name} — {l.state} ({l.riskScore} • {l.riskLevel})
            </option>
          ))}
        </select>
      </div>

      {/* Prediction Score + Stacked Factor Attribution Banner */}
      <div className="glass rounded-2xl p-6 animate-fade-up">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 flex items-center gap-5">
            <div
              className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border-2"
              style={{ borderColor: color, backgroundColor: `${color}18` }}
            >
              <div className="text-center">
                <div className="font-display text-3xl font-black text-white">{loc.riskScore}</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-300">/ 100</div>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400">Primary Risk Driver</div>
              <div className="font-display text-lg font-bold text-white mt-0.5">{loc.dominantFactor}</div>
              <div className="flex items-center gap-2 mt-2 text-xs text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> Model Confidence: {loc.confidencePct}%
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="font-semibold">Stacked Factor Attribution (How each driver builds the {loc.riskScore} score)</span>
              <span className="font-mono text-cyan-300">100% Explainable Additive Model</span>
            </div>
            <div className="h-6 rounded-xl bg-slate-800/80 overflow-hidden flex border border-slate-700/60">
              {loc.factors.map((f) => (
                <div
                  key={f.key}
                  title={`${f.label}: +${f.points} pts (${f.sharePct}%)`}
                  style={{ width: `${f.sharePct}%`, backgroundColor: f.color }}
                  className="h-full transition-all duration-500 flex items-center justify-center text-[10px] font-bold text-slate-950 overflow-hidden"
                >
                  {f.sharePct >= 14 ? `${f.sharePct}%` : ""}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
              {loc.factors.map((f) => (
                <div key={f.key} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                  <span className="text-slate-300">{f.shortLabel}:</span>
                  <span className="font-mono font-bold text-white">+{f.points}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 sm:gap-6 border-b border-blue-900/30 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            data-testid={`risk-tab-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            className={`relative pb-3 px-2 text-sm sm:text-base font-medium whitespace-nowrap transition ${
              tab === t ? "text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t}
            {tab === t && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />}
          </button>
        ))}
      </div>

      {/* TAB 1: DETAILED CONTRIBUTING FACTORS */}
      {tab === "Contributing Factors" && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart of Factor Points */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-display text-lg font-bold text-white mb-1">
                Point Contribution to Prediction Score
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Exact points each environmental &amp; terrain factor adds to {loc.name}&apos;s {loc.riskScore}/100 risk score
              </p>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={loc.factors} layout="vertical" margin={{ top: 5, right: 24, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} domain={[0, 30]} />
                    <YAxis type="category" dataKey="shortLabel" stroke="#e2e8f0" fontSize={12} width={82} />
                    <Tooltip
                      contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }}
                      formatter={(val, _, p) => [`+${val} pts (${p.payload.sharePct}% share)`, p.payload.label]}
                    />
                    <Bar dataKey="points" radius={[0, 6, 6, 0]}>
                      {loc.factors.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar Chart vs Pan-India Baseline */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-display text-lg font-bold text-white mb-1">
                Multi-Factor Hazard Profile vs Pan-India Mean
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Normalized 0–100 intensity across all 6 susceptibility dimensions
              </p>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(148,163,184,0.2)" />
                    <PolarAngleAxis dataKey="subject" stroke="#cbd5e1" fontSize={11} />
                    <Radar name={loc.name} dataKey="district" stroke={color} fill={color} fillOpacity={0.35} />
                    <Radar name="Pan-India Avg" dataKey="panIndiaAvg" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.1} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed 6 Factor Attribution Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loc.factors.map((f) => {
              const sev = severityLabel(f.normScore);
              const sCol = severityColor(f.normScore);
              return (
                <div key={f.key} className="glass rounded-2xl p-5 flex flex-col justify-between border border-blue-900/30">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-400 font-medium">Weight: {f.weightPct}% of model</div>
                        <h4 className="font-display text-base font-bold text-white mt-0.5">{f.label}</h4>
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                        style={{ backgroundColor: `${sCol}20`, color: sCol }}
                      >
                        {sev}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Measured</div>
                        <div className="text-xs font-semibold text-white mt-0.5">{f.rawDisplay}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Score Added</div>
                        <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">+{f.points} pts</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Risk Share</div>
                        <div className="text-sm font-mono font-bold text-white mt-0.5">{f.sharePct}%</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Factor Stress Index</span>
                        <span>{f.normScore} / 100</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${f.normScore}%`, backgroundColor: f.color }} />
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">{f.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-emerald-300">
                    <strong>Mitigation:</strong> {f.mitigation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE WHAT-IF PREDICTOR */}
      {tab === "What-If Simulator" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
          <div className="glass rounded-2xl p-6 lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-cyan-400" />
                <h3 className="font-display text-lg font-bold text-white">Interactive Factor Prediction Simulator</h3>
              </div>
              <button
                onClick={() =>
                  setSim({
                    rainfallMm: loc.rainfallMm,
                    terrainSlopeDeg: loc.terrainSlopeDeg,
                    soilStability: loc.soilStability,
                    soilMoisture: loc.soilMoisture,
                    seismicIndex: loc.seismicIndex,
                    vegetationNdvi: loc.vegetationNdvi,
                    roadCutDisturbance: loc.roadCutDisturbance,
                  })
                }
                className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/70"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset to {loc.name}
              </button>
            </div>

            {[
              { key: "rainfallMm", label: "72h Rainfall Accumulation", min: 20, max: 350, unit: "mm" },
              { key: "terrainSlopeDeg", label: "Terrain Slope Angle", min: 5, max: 60, unit: "°" },
              { key: "soilMoisture", label: "Subsurface Soil Moisture", min: 15, max: 98, unit: "%" },
              { key: "soilStability", label: "Soil Shear Stability Index (higher = safer)", min: 15, max: 90, unit: "/100" },
              { key: "seismicIndex", label: "Seismic Hazard Index (BIS Zone)", min: 10, max: 95, unit: "/100" },
              { key: "vegetationNdvi", label: "Vegetation Cover / NDVI (higher = safer)", min: 10, max: 90, unit: "%" },
              { key: "roadCutDisturbance", label: "Road-Cut & Drainage Stress", min: 10, max: 95, unit: "/100" },
            ].map((s) => (
              <div key={s.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200 font-medium">{s.label}</span>
                  <span className="font-mono font-bold text-cyan-300">
                    {sim[s.key]} {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={sim[s.key]}
                  onChange={(e) => setSim((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="glass rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-300 font-semibold">
                <Sparkles className="h-4 w-4" /> Real-Time Predicted Output
              </div>
              <div className="mt-4 flex items-center justify-between p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                <div>
                  <div className="text-xs text-slate-400">Simulated Risk Score</div>
                  <div className="font-display text-4xl font-black text-white mt-1">
                    {simResult.riskScore} <span className="text-base text-slate-400">/ 100</span>
                  </div>
                </div>
                <RiskBadge level={simResult.riskLevel} size="lg" />
              </div>

              <div className="mt-5 space-y-3">
                <div className="text-xs font-semibold text-slate-300">Simulated Factor Contributions</div>
                {simResult.factors.map((f) => (
                  <div key={f.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{f.label}</span>
                      <span className="font-mono text-white font-semibold">
                        +{f.points} pts ({f.sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${f.sharePct}%`, backgroundColor: f.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 p-3 text-xs text-slate-300">
              <strong>Primary Driver:</strong> {simResult.dominantFactor} accounts for{" "}
              <span className="text-cyan-300 font-semibold">{simResult.factors[0].sharePct}%</span> of the simulated hazard score.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORY & LINKED SATELLITE TILE */}
      {tab === "History & Satellite" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
          <div className="glass rounded-2xl p-6 lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-white mb-1">7-Day Risk Trajectory — {loc.name}</h3>
            <p className="text-xs text-slate-400 mb-4">Temporal evolution of composite susceptibility score</p>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={loc.history} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(59,130,246,0.35)", borderRadius: 12, color: "#fff" }} />
                  <Line type="monotone" dataKey="score" stroke={color} strokeWidth={3} dot={{ r: 4, fill: color }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Satellite className="h-5 w-5 text-cyan-400" />
                <h3 className="font-display text-lg font-bold text-white">Regional Satellite Tile</h3>
              </div>
              <button onClick={() => navigate("/dataset")} className="text-xs text-cyan-300 hover:underline">
                Open Gallery →
              </button>
            </div>
            {loc.satelliteTile ? (
              <>
                <img
                  src={loc.satelliteTile.publicUrl}
                  alt={loc.satelliteTile.title}
                  className="w-full rounded-xl border border-blue-900/40 object-cover"
                />
                <div className="text-sm font-semibold text-white">{loc.satelliteTile.title}</div>
                <div className="text-xs text-slate-400">
                  {loc.satelliteTile.sensor} • {loc.satelliteTile.coordinates}
                </div>
                <p className="text-xs text-slate-300">{loc.satelliteTile.description}</p>
              </>
            ) : (
              <div className="text-sm text-slate-400">Satellite raster linked in Dataset Hub.</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: IMPACT & RECOMMENDATIONS */}
      {tab === "Impact & Mitigation" && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Milestone, label: "Roads / Ghats at Risk", value: loc.roads, color: "#F97316" },
              { icon: Home, label: "Vulnerable Settlements", value: loc.villages, color: "#FACC15" },
              { icon: Building2, label: "Critical Infrastructure", value: loc.infrastructure, color: "#38BDF8" },
              { icon: Users, label: "Exposed Population", value: loc.population.toLocaleString(), color: "#A855F7" },
            ].map((it) => {
              const Icon = it.icon;
              return (
                <div key={it.label} className="glass rounded-2xl p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl mb-3" style={{ backgroundColor: `${it.color}22` }}>
                    <Icon className="h-5 w-5" style={{ color: it.color }} />
                  </span>
                  <div className="font-display text-2xl font-extrabold text-white">{it.value}</div>
                  <div className="text-xs text-slate-400 mt-1">{it.label}</div>
                </div>
              );
            })}
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Mountain className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-lg font-bold text-white">Actionable Terrain Mitigation Plan</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {loc.recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl bg-slate-800/45 p-4 border border-slate-700/50">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-blue-600 text-white text-xs font-bold shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-200">{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
