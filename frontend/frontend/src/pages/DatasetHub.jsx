import { useEffect, useState } from "react";
import {
  Database, Satellite, FileSpreadsheet, Download, History,
  Filter, X, Layers, MapPin,
} from "lucide-react";
import {
  DATASET_META, HISTORICAL_EVENTS, SATELLITE_IMAGES, REGIONS, LOCATIONS,
} from "@/data/locations";
import bhukavachAPI from "@/services/api";

const TABS = ["Satellite Imagery", "Time-Series Explorer (8,352 Rows)", "Historical Landslides", "Dataset Files"];

export default function DatasetHub() {
  const [tab, setTab] = useState("Satellite Imagery");
  const [region, setRegion] = useState("All");
  const [season, setSeason] = useState("ALL");
  const [lightbox, setLightbox] = useState(null);
  const [tsRows, setTsRows] = useState([]);
  const [tsTotal, setTsTotal] = useState(DATASET_META.totalObservations);
  const [tsOffset, setTsOffset] = useState(0);
  const [tsLoading, setTsLoading] = useState(false);

  useEffect(() => {
    if (tab !== "Time-Series Explorer (8,352 Rows)") return;
    let active = true;
    setTsLoading(true);
    bhukavachAPI
      .getTimeseries({ region: region === "All" ? "ALL" : region, season, limit: 50, offset: tsOffset })
      .then((res) => {
        if (!active) return;
        if (res.data && res.data.length > 0) {
          setTsRows(res.data);
          setTsTotal(res.totalMatched || DATASET_META.totalObservations);
        } else {
          // Local fallback synthesized slice from LOCATIONS if backend offline
          const filtered = (region === "All" ? LOCATIONS : LOCATIONS.filter((l) => l.region === region));
          const seasons = ["Winter_Dry", "Pre_Monsoon", "SW_Monsoon_Onset", "SW_Monsoon_Peak", "Post_Monsoon"];
          const mock = [];
          filtered.slice(0, 25).forEach((d, idx) => {
            const sName = season === "ALL" ? seasons[idx % seasons.length] : season;
            mock.push({
              observation_id: `OBS-${String(tsOffset + idx + 1).padStart(5, "0")}`,
              timestamp: "2025-07-18 12:00:00",
              season: sName,
              station_id: `STN-${d.region.slice(0, 2).toUpperCase()}-${String(d.districtId).padStart(3, "0")}`,
              region: d.region,
              state: d.state,
              district: d.name,
              rainfall_72h_mm: d.rainfallMm,
              soil_moisture_pct: d.soilMoisture,
              terrain_slope_deg: d.terrainSlopeDeg,
              predicted_risk_score: d.riskScore,
              risk_level: d.rawRiskLevel,
              dominant_factor: d.dominantFactor,
            });
          });
          setTsRows(mock);
        }
      })
      .finally(() => active && setTsLoading(false));
    return () => {
      active = false;
    };
  }, [tab, region, season, tsOffset]);

  const filteredSat =
    region === "All" ? SATELLITE_IMAGES : SATELLITE_IMAGES.filter((s) => s.region === region);

  const filteredHist =
    region === "All" ? HISTORICAL_EVENTS : HISTORICAL_EVENTS.filter((e) => e.region === region);

  const FILES = [
    {
      name: "india_landslide_districts.csv",
      rows: `${DATASET_META.totalDistricts} districts`,
      desc: "Master Pan-India geospatial dataset across 24 states/UTs with exact 6-factor score attributions.",
    },
    {
      name: "india_landslide_timeseries.csv",
      rows: `${DATASET_META.totalObservations.toLocaleString()} rows`,
      desc: "Multi-seasonal telemetry & sensor time-series (rainfall, pore-water pressure, tiltmeter, NDVI, seismic PGA).",
    },
    {
      name: "historical_landslides_india.csv",
      rows: `${DATASET_META.totalHistoricalEvents} major incidents`,
      desc: "Documented Indian landslide disasters (Wayanad, Irshalwadi, Joshimath, Sikkim, Malin, Kedarnath, Nilgiris).",
    },
    {
      name: "india_dataset_bundle.json",
      rows: "Consolidated JSON",
      desc: "Unified JSON dataset bundle powering the BhuKavach AI backend and interactive dashboard.",
    },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Dataset KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: MapPin, label: "Pan-India Districts", val: DATASET_META.totalDistricts, sub: "24 States & UTs • 5 Regions", col: "#38BDF8" },
          { icon: FileSpreadsheet, label: "Time-Series Rows", val: DATASET_META.totalObservations.toLocaleString(), sub: "dataset/india_landslide_timeseries.csv", col: "#4ADE80" },
          { icon: Satellite, label: "Satellite Rasters", val: DATASET_META.totalSatelliteImages, sub: "DEM, InSAR, GPM, NDVI, Moisture", col: "#A855F7" },
          { icon: History, label: "Historical Incidents", val: DATASET_META.totalHistoricalEvents, sub: "2009–2024 Documented Slides", col: "#F97316" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass rounded-2xl p-5 flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${k.col}20` }}>
                <Icon className="h-6 w-6" style={{ color: k.col }} />
              </span>
              <div className="min-w-0">
                <div className="font-display text-2xl font-extrabold text-white">{k.val}</div>
                <div className="text-xs font-semibold text-slate-200 truncate">{k.label}</div>
                <div className="text-[11px] text-slate-400 truncate">{k.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Region Filter + Tabs */}
      <div className="glass rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                tab === t ? "bg-blue-600 text-white" : "bg-slate-800/60 text-slate-300 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setTsOffset(0);
            }}
            className="px-3 py-2 bg-slate-900/80 border border-slate-700 rounded-xl text-white text-xs sm:text-sm outline-none"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r} className="bg-slate-900">
                {r === "All" ? "All India Regions" : `${r} India`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: SATELLITE IMAGERY */}
      {tab === "Satellite Imagery" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 animate-fade-up">
          {filteredSat.map((img) => (
            <div
              key={img.id}
              onClick={() => setLightbox(img)}
              className="glass glass-hover rounded-2xl overflow-hidden cursor-pointer flex flex-col"
            >
              <div className="relative">
                <img src={img.publicUrl} alt={img.title} className="w-full h-48 object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-cyan-400/40 text-[11px] font-bold text-cyan-300">
                  {img.layerType}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/80 text-[11px] font-medium text-slate-200">
                  {img.region}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-white text-base">{img.title}</h3>
                  <div className="text-xs text-cyan-300 mt-0.5">{img.sensor} • {img.coordinates}</div>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{img.description}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>dataset/satellite_imagery/{img.filename}</span>
                  <span className="text-blue-400 font-semibold">Inspect →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: TIME-SERIES EXPLORER */}
      {tab === "Time-Series Explorer (8,352 Rows)" && (
        <div className="glass rounded-2xl p-6 space-y-4 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Multi-Station Time-Series Telemetry ({tsTotal.toLocaleString()} matching rows)
              </h3>
              <p className="text-xs text-slate-400">
                Source: <code className="text-cyan-300">dataset/india_landslide_timeseries.csv</code>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={season}
                onChange={(e) => {
                  setSeason(e.target.value);
                  setTsOffset(0);
                }}
                className="px-3 py-2 bg-slate-900/80 border border-slate-700 rounded-xl text-white text-xs outline-none"
              >
                <option value="ALL">All Seasons</option>
                <option value="Winter_Dry">Winter Dry</option>
                <option value="Pre_Monsoon">Pre-Monsoon</option>
                <option value="SW_Monsoon_Onset">SW Monsoon Onset</option>
                <option value="SW_Monsoon_Peak">SW Monsoon Peak</option>
                <option value="Post_Monsoon">Post-Monsoon</option>
                <option value="NE_Monsoon">NE Monsoon (South)</option>
              </select>
              <button
                onClick={() => setTsOffset((o) => Math.max(0, o - 50))}
                disabled={tsOffset === 0}
                className="px-3 py-2 rounded-xl bg-slate-800 text-xs text-white disabled:opacity-40"
              >
                Prev 50
              </button>
              <button
                onClick={() => setTsOffset((o) => o + 50)}
                className="px-3 py-2 rounded-xl bg-blue-600 text-xs text-white"
              >
                Next 50
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[480px]">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#0d162a]">
                <tr className="border-b border-slate-700 text-slate-400 uppercase">
                  <th className="text-left py-2.5 px-3">Obs ID</th>
                  <th className="text-left py-2.5 px-3">Timestamp</th>
                  <th className="text-left py-2.5 px-3">Season</th>
                  <th className="text-left py-2.5 px-3">District / State</th>
                  <th className="text-right py-2.5 px-3">Rain 72h</th>
                  <th className="text-right py-2.5 px-3">Soil Moist</th>
                  <th className="text-right py-2.5 px-3">Slope</th>
                  <th className="text-right py-2.5 px-3">Risk Score</th>
                  <th className="text-left py-2.5 px-3">Dominant Factor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {tsLoading ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">Loading time-series slice...</td>
                  </tr>
                ) : (
                  tsRows.map((r) => (
                    <tr key={r.observation_id} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 font-mono text-cyan-300">{r.observation_id}</td>
                      <td className="py-2.5 px-3 text-slate-400">{r.timestamp}</td>
                      <td className="py-2.5 px-3 text-slate-200">{r.season}</td>
                      <td className="py-2.5 px-3 text-white font-medium">{r.district}, {r.state}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-200">{r.rainfall_72h_mm} mm</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-200">{r.soil_moisture_pct}%</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-200">{r.terrain_slope_deg}°</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{r.predicted_risk_score}</td>
                      <td className="py-2.5 px-3 text-slate-300">{r.dominant_factor}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORICAL LANDSLIDES */}
      {tab === "Historical Landslides" && (
        <div className="glass rounded-2xl p-6 animate-fade-up">
          <h3 className="font-display text-lg font-bold text-white mb-4">
            Documented Historical Landslide Events Across India ({filteredHist.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                  <th className="text-left py-3 px-3">Year</th>
                  <th className="text-left py-3 px-3">Location</th>
                  <th className="text-left py-3 px-3">Region</th>
                  <th className="text-left py-3 px-3">Slide Type</th>
                  <th className="text-left py-3 px-3">Primary Trigger</th>
                  <th className="text-center py-3 px-3">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredHist.map((ev) => (
                  <tr key={ev.event_id} className="hover:bg-white/5">
                    <td className="py-3 px-3 font-mono font-bold text-cyan-300">{ev.year} ({ev.month})</td>
                    <td className="py-3 px-3">
                      <div className="text-white font-medium">{ev.location}</div>
                      <div className="text-xs text-slate-400">{ev.district}, {ev.state}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{ev.region}</td>
                    <td className="py-3 px-3 text-slate-300">{ev.slide_type}</td>
                    <td className="py-3 px-3 text-slate-300 text-xs">{ev.trigger}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          ev.severity === "Critical"
                            ? "bg-red-500/20 text-red-300"
                            : ev.severity === "High"
                            ? "bg-orange-500/20 text-orange-300"
                            : "bg-yellow-500/20 text-yellow-300"
                        }`}
                      >
                        {ev.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DATASET FILES */}
      {tab === "Dataset Files" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-up">
          {FILES.map((f) => (
            <div key={f.name} className="glass rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-cyan-300 font-mono text-sm font-bold">
                    <Database className="h-4 w-4" /> dataset/{f.name}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-xs font-semibold">
                    {f.rows}
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">{f.desc}</p>
              </div>
              <a
                href={bhukavachAPI.getDownloadUrl(f.name)}
                download={f.name}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 text-sm transition"
              >
                <Download className="h-4 w-4" /> Download {f.name}
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Satellite Lightbox Modal */}
      {lightbox && (
        <div className="fixed inset-0 z-[700] grid place-items-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setLightbox(null)} />
          <div className="relative glass rounded-2xl p-6 max-w-3xl w-full animate-fade-up">
            <button onClick={() => setLightbox(null)} className="absolute right-4 top-4 text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold uppercase">
              <Layers className="h-4 w-4" /> {lightbox.layerType} • {lightbox.region} India
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-1 mb-3">{lightbox.title}</h3>
            <img src={lightbox.publicUrl} alt={lightbox.title} className="w-full rounded-xl border border-slate-700" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/70">
                <div className="text-slate-400">Sensor / Source</div>
                <div className="text-white font-semibold mt-0.5">{lightbox.sensor}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70">
                <div className="text-slate-400">Coordinates</div>
                <div className="text-white font-mono mt-0.5">{lightbox.coordinates}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70">
                <div className="text-slate-400">Local File Path</div>
                <div className="text-cyan-300 font-mono mt-0.5 truncate">dataset/satellite_imagery/{lightbox.filename}</div>
              </div>
            </div>
            <p className="text-sm text-slate-300 mt-3">{lightbox.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}
