import { useMemo, useState } from "react";
import { Search, Layers as LayersIcon, Filter, LocateFixed, Plus, Minus, ChevronDown } from "lucide-react";
import MapView from "@/components/MapView";
import LocationDetails from "@/components/LocationDetails";
import { LOCATIONS, REGIONS, REGION_PRESETS, getLocation } from "@/data/locations";
import { riskColor, RISK_ORDER } from "@/lib/risk";
import { useApp } from "@/context/AppContext";

export default function MapPage() {
  const { layers, toggleLayer, selectedLocationId, setSelectedLocationId } = useApp();
  const [query, setQuery] = useState("");
  const [showPanel, setShowPanel] = useState(true);
  const [riskFilter, setRiskFilter] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All");
  const [flyTarget, setFlyTarget] = useState(null);
  const [showLayers, setShowLayers] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const selected = getLocation(selectedLocationId);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return LOCATIONS.filter((l) => `${l.name} ${l.state} ${l.region}`.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  const pick = (id) => {
    setSelectedLocationId(id);
    setShowPanel(true);
    setQuery("");
  };

  const selectRegionPreset = (reg) => {
    setRegionFilter(reg);
    const preset = REGION_PRESETS[reg] || REGION_PRESETS.All;
    setFlyTarget({ center: preset.center, zoom: preset.zoom, t: Date.now() });
  };

  const layerToggles = [
    { key: "landslideRisk", label: "Landslide Risk" },
    { key: "rainfall", label: "Rainfall Radar" },
    { key: "villages", label: "Settlements" },
  ];

  return (
    <div className="relative h-[calc(100vh-73px)] w-full overflow-hidden">
      <MapView
        layers={layers}
        selectedId={selectedLocationId}
        onSelect={pick}
        riskFilter={riskFilter}
        regionFilter={regionFilter}
        flyTarget={flyTarget}
      />

      {/* Search top-left */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto sm:w-[320px] z-[600]">
        <div className="glass rounded-xl flex items-center gap-2 px-4 py-2.5">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            data-testid="map-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any Indian district..."
            className="flex-1 bg-transparent outline-none text-white placeholder:text-slate-400 text-sm"
          />
        </div>
        {matches.length > 0 && (
          <div className="glass rounded-xl mt-2 overflow-hidden max-h-72 overflow-y-auto" data-testid="map-search-results">
            {matches.map((m) => (
              <button
                key={m.id}
                onClick={() => pick(m.id)}
                data-testid={`map-search-result-${m.id}`}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/5 transition"
              >
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: riskColor(m.riskLevel) }} />
                <div>
                  <div className="text-sm text-white">{m.name}, {m.state}</div>
                  <div className="text-xs text-slate-400">{m.region} India • {m.riskLevel} ({m.riskScore})</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Regional Quick Zoom Bar (Top Center/Right) */}
      <div className="absolute top-[64px] left-4 sm:left-[344px] sm:top-4 z-[550] flex flex-wrap gap-1.5 max-w-[calc(100vw-2rem)]">
        {REGIONS.map((r) => (
          <button
            key={r}
            onClick={() => selectRegionPreset(r)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
              regionFilter === r ? "bg-blue-600 text-white shadow-lg" : "glass text-slate-200 hover:bg-white/10"
            }`}
          >
            {r === "All" ? "All India" : r}
          </button>
        ))}
      </div>

      {/* Location details panel */}
      {selected && showPanel && matches.length === 0 && (
        <div className="absolute top-[120px] left-4 sm:top-[74px] z-[500]">
          <LocationDetails location={selected} onClose={() => setShowPanel(false)} />
        </div>
      )}

      {/* Top-right controls */}
      <div className="absolute top-[110px] right-4 sm:top-4 z-[550] flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => { setShowFilter((s) => !s); setShowLayers(false); }}
            className="glass rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-white"
            data-testid="map-risk-layer-btn"
          >
            {riskFilter === "All" ? "All Risks" : riskFilter} <ChevronDown className="h-4 w-4" />
          </button>
          {showFilter && (
            <div className="glass rounded-xl mt-2 p-2 absolute right-0 w-44" data-testid="map-risk-filter-menu">
              {["All", ...RISK_ORDER].map((r) => (
                <button
                  key={r}
                  onClick={() => { setRiskFilter(r); setShowFilter(false); }}
                  data-testid={`map-filter-${r.toLowerCase().replace(/ /g, "-")}`}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    riskFilter === r ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {r === "All" ? "All Levels" : r}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => { setShowLayers((s) => !s); setShowFilter(false); }}
            className="glass rounded-xl h-10 w-10 grid place-items-center text-white"
            data-testid="map-layers-btn"
          >
            <LayersIcon className="h-4 w-4" />
          </button>
          {showLayers && (
            <div className="glass rounded-xl mt-2 p-3 absolute right-0 w-52 space-y-2" data-testid="map-layers-menu">
              {layerToggles.map((l) => (
                <label key={l.key} className="flex items-center justify-between text-sm text-slate-200 cursor-pointer">
                  {l.label}
                  <input
                    type="checkbox"
                    checked={layers[l.key]}
                    onChange={() => toggleLayer(l.key)}
                    data-testid={`map-layer-toggle-${l.key}`}
                    className="accent-blue-500 h-4 w-4"
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => { setRiskFilter("All"); selectRegionPreset("All"); }}
          title="Reset to All India"
          className="glass rounded-xl h-10 w-10 grid place-items-center text-white"
          data-testid="map-filter-reset-btn"
        >
          <Filter className="h-4 w-4" />
        </button>
      </div>

      {/* Zoom controls bottom-right */}
      <div className="absolute bottom-6 right-4 z-[500] flex flex-col gap-2">
        <div className="glass rounded-xl overflow-hidden flex flex-col">
          <button onClick={() => window.__jatZoom?.(1)} className="h-10 w-10 grid place-items-center text-white hover:bg-white/5" data-testid="map-zoom-in">
            <Plus className="h-5 w-5" />
          </button>
          <div className="h-px bg-blue-900/40" />
          <button onClick={() => window.__jatZoom?.(-1)} className="h-10 w-10 grid place-items-center text-white hover:bg-white/5" data-testid="map-zoom-out">
            <Minus className="h-5 w-5" />
          </button>
        </div>
        <button
          onClick={() => selectRegionPreset("All")}
          className="glass rounded-xl h-10 w-10 grid place-items-center text-white"
          data-testid="map-recenter-btn"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Legend bottom-left */}
      <div className="absolute bottom-6 left-4 z-[500] glass rounded-xl p-4" data-testid="map-legend">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Pan-India Risk Level</div>
        <div className="space-y-1.5">
          {RISK_ORDER.map((r) => (
            <div key={r} className="flex items-center gap-2 text-xs text-slate-200">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: riskColor(r) }} />
              {r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
