import { useEffect, useRef } from "react";
import L from "leaflet";
import { LOCATIONS, STATE_LABELS } from "@/data/locations";
import { generateRiskPoints, generateRainfallPoints, riskColor } from "@/lib/risk";

const RISK_POINTS = generateRiskPoints(LOCATIONS);
const RAIN_POINTS = generateRainfallPoints(LOCATIONS);

function pinIcon(color) {
  return L.divIcon({
    className: "jat-pin",
    html: `<div style="position:relative;width:24px;height:32px">
      <svg width="24" height="32" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.4 0 0 5.4 0 12c0 8.4 12 20 12 20s12-11.6 12-20C24 5.4 18.6 0 12 0z" fill="${color}"/>
        <circle cx="12" cy="12" r="4.5" fill="#fff"/>
      </svg>
    </div>`,
    iconSize: [24, 32],
    iconAnchor: [12, 32],
  });
}

export default function MapView({ layers, selectedId, onSelect, riskFilter = "All", regionFilter = "All", flyTarget }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const layerGroups = useRef({});
  const markerRefs = useRef({});

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    const map = L.map(containerRef.current, {
      center: [22.4, 82.8],
      zoom: 5,
      zoomControl: false,
      attributionControl: false,
      minZoom: 4,
      maxZoom: 14,
    });
    mapRef.current = map;

    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17,
    }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17,
      opacity: 0.55,
    }).addTo(map);

    layerGroups.current = {
      risk: L.layerGroup().addTo(map),
      rainfall: L.layerGroup(),
      villages: L.layerGroup().addTo(map),
      markers: L.layerGroup().addTo(map),
      labels: L.layerGroup().addTo(map),
    };

    STATE_LABELS.forEach((s) => {
      L.marker([s.lat, s.lng], {
        icon: L.divIcon({ className: "jat-state-label", html: s.name, iconSize: [140, 20] }),
        interactive: false,
      }).addTo(layerGroups.current.labels);
    });

    setTimeout(() => map.invalidateSize(), 200);
    window.__jatZoom = (delta) => map.setZoom(map.getZoom() + delta);

    return () => {
      delete window.__jatZoom;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers by riskFilter + regionFilter
  useEffect(() => {
    const gMarkers = layerGroups.current.markers;
    const gRisk = layerGroups.current.risk;
    const gVillages = layerGroups.current.villages;
    if (!gMarkers || !gRisk || !gVillages) return;

    gMarkers.clearLayers();
    gRisk.clearLayers();
    gVillages.clearLayers();
    markerRefs.current = {};

    const visibleLocs = LOCATIONS.filter((l) => {
      const rMatch = regionFilter === "All" || l.region === regionFilter;
      const lvlMatch = riskFilter === "All" || l.riskLevel === riskFilter;
      return rMatch && lvlMatch;
    });

    visibleLocs.forEach((loc) => {
      const col = riskColor(loc.riskLevel);
      const m = L.marker([loc.latitude, loc.longitude], { icon: pinIcon(col) });
      m.bindPopup(
        `<div style="min-width:190px">
          <div style="font-weight:700;font-size:14px">${loc.name}, ${loc.state}</div>
          <div style="font-size:11px;color:#38bdf8;margin-top:1px">${loc.region} India • ${loc.geologicalZone}</div>
          <div style="color:${col};font-weight:700;margin-top:6px">${loc.riskLevel} Risk (${loc.riskScore}/100)</div>
          <div style="color:#cbd5e1;font-size:11px;margin-top:3px">Primary Driver: ${loc.dominantFactor}</div>
        </div>`
      );
      m.on("click", () => onSelect && onSelect(loc.id));
      markerRefs.current[loc.id] = m;
      m.addTo(gMarkers);

      L.circleMarker([loc.latitude + 0.05, loc.longitude + 0.05], {
        radius: 3,
        fillColor: "#e2e8f0",
        fillOpacity: 0.8,
        color: "#0f172a",
        weight: 1,
      }).addTo(gVillages);
    });

    RISK_POINTS.forEach((p) => {
      if (regionFilter !== "All" && p.region !== regionFilter) return;
      if (riskFilter !== "All" && p.level !== riskFilter) return;
      L.circleMarker([p.lat, p.lng], {
        radius: p.level === "Extreme" ? 8 : p.level === "Very High" ? 7 : 5.5,
        fillColor: riskColor(p.level),
        fillOpacity: 0.55,
        stroke: false,
      }).addTo(gRisk);
    });
  }, [riskFilter, regionFilter, onSelect]);

  // Rainfall overlay points
  useEffect(() => {
    const g = layerGroups.current.rainfall;
    if (!g) return;
    if (g.getLayers().length === 0) {
      RAIN_POINTS.forEach((p) => {
        L.circleMarker([p.lat, p.lng], {
          radius: 10 + p.intensity * 14,
          fillColor: "#38bdf8",
          fillOpacity: 0.16 + p.intensity * 0.2,
          stroke: false,
        }).addTo(g);
      });
    }
  }, []);

  // Toggle layers
  useEffect(() => {
    const map = mapRef.current;
    const g = layerGroups.current;
    if (!map || !g.risk) return;
    const set = (grp, on) => {
      if (!grp) return;
      if (on && !map.hasLayer(grp)) grp.addTo(map);
      if (!on && map.hasLayer(grp)) map.removeLayer(grp);
    };
    set(g.risk, layers.landslideRisk);
    set(g.rainfall, layers.rainfall);
    set(g.villages, layers.villages);
  }, [layers]);

  // Fly to selected marker
  useEffect(() => {
    const map = mapRef.current;
    const m = markerRefs.current[selectedId];
    const loc = LOCATIONS.find((l) => l.id === selectedId);
    if (!map || !loc) return;
    map.flyTo([loc.latitude, loc.longitude], 8, { duration: 0.85 });
    if (m) setTimeout(() => m.openPopup(), 650);
  }, [selectedId]);

  // Regional fly target
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyTarget) return;
    map.flyTo(flyTarget.center, flyTarget.zoom, { duration: 0.85 });
  }, [flyTarget]);

  return <div ref={containerRef} className="absolute inset-0 h-full w-full" data-testid="leaflet-map" />;
}
