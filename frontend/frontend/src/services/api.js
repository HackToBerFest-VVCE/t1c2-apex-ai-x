/**
 * BhuKavach AI — API Service Layer
 * Connects to local backend API on localhost when available, and seamlessly
 * serves the full 8,352-row Pan-India dataset statically on Vercel / production.
 */

import axios from "axios";
import indiaBundle from "@/data/indiaDataset.json";
import { computeFactorAttribution } from "@/lib/risk";

const IS_LOCALHOST =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || (IS_LOCALHOST ? "http://localhost:5000" : "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4000,
  headers: { "Content-Type": "application/json" },
});

let cachedTimeseriesRows = null;

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

async function loadStaticTimeseries() {
  if (cachedTimeseriesRows) return cachedTimeseriesRows;
  const res = await fetch("/dataset/india_landslide_timeseries.csv");
  const text = await res.text();
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) return [];
  const headers = parseCsvLine(lines[0]);
  cachedTimeseriesRows = lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i];
    });
    return obj;
  });
  return cachedTimeseriesRows;
}

function buildLocalSummary(region = "ALL") {
  const districts =
    region && region !== "ALL"
      ? indiaBundle.districts.filter((d) => d.region.toLowerCase() === region.toLowerCase())
      : indiaBundle.districts;

  const avg = (arr, key) =>
    arr.length ? arr.reduce((acc, item) => acc + Number(item[key] || 0), 0) / arr.length : 0;

  const riskOrder = ["EXTREME", "VERY_HIGH", "HIGH", "MODERATE", "LOW"];
  const riskDistribution = riskOrder.map((level) => ({
    level,
    count: districts.filter((d) => d.risk_level === level).length,
  }));

  const stateMap = {};
  const regionMap = {};
  districts.forEach((d) => {
    if (!stateMap[d.state]) stateMap[d.state] = { state: d.state, region: d.region, items: [] };
    stateMap[d.state].items.push(d);
    if (!regionMap[d.region]) regionMap[d.region] = { region: d.region, items: [] };
    regionMap[d.region].items.push(d);
  });

  const stateDistribution = Object.values(stateMap)
    .map((entry) => ({
      state: entry.state,
      region: entry.region,
      districtCount: entry.items.length,
      avgRiskScore: Number(avg(entry.items, "risk_score").toFixed(2)),
      highRiskCount: entry.items.filter((x) => ["EXTREME", "VERY_HIGH"].includes(x.risk_level)).length,
    }))
    .sort((a, b) => b.avgRiskScore - a.avgRiskScore);

  const regionDistribution = Object.values(regionMap)
    .map((entry) => ({
      region: entry.region,
      districtCount: entry.items.length,
      statesCount: new Set(entry.items.map((x) => x.state)).size,
      avgRiskScore: Number(avg(entry.items, "risk_score").toFixed(2)),
      avgRainfall: Math.round(avg(entry.items, "rainfall_mm")),
      extremeOrVeryHigh: entry.items.filter((x) => ["EXTREME", "VERY_HIGH"].includes(x.risk_level)).length,
    }))
    .sort((a, b) => b.avgRiskScore - a.avgRiskScore);

  const topHighRiskDistricts = [...districts].sort((a, b) => b.risk_score - a.risk_score).slice(0, 12);

  return {
    success: true,
    source: "LOCAL_SYNTHETIC_BUNDLE",
    summary: {
      totalDistricts: districts.length,
      totalStates: new Set(districts.map((d) => d.state)).size,
      totalRegions: new Set(districts.map((d) => d.region)).size,
      totalObservations: indiaBundle.totalObservations,
      averageRainfall: Math.round(avg(districts, "rainfall_mm")),
      averageSlope: Number(avg(districts, "terrain_slope_deg").toFixed(1)),
      averageSoilStability: Math.round(avg(districts, "soil_stability_index")),
      averageRiskScore: Number(avg(districts, "risk_score").toFixed(2)),
    },
    riskDistribution,
    regionDistribution,
    stateDistribution,
    topHighRiskDistricts,
  };
}

export const bhukavachAPI = {
  getHealth: async () => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.get("/health");
        return res.data;
      } catch {}
    }
    return {
      status: "ok",
      service: "BhuKavach AI Local Engine",
      engine: "STATIC_SYNTHETIC_BUNDLE",
      dataset: {
        districts: indiaBundle.totalDistricts,
        observations: indiaBundle.totalObservations,
        historicalEvents: indiaBundle.totalHistoricalEvents,
        satelliteImages: indiaBundle.totalSatelliteImages,
      },
    };
  },

  getIndiaDistricts: async (params = {}) => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.get("/api/india-districts", { params });
        return res.data;
      } catch {}
    }
    return {
      success: true,
      count: indiaBundle.districts.length,
      data: indiaBundle.districts,
      source: "STATIC_SYNTHETIC_BUNDLE",
    };
  },

  getIndiaDistrictSummary: async (region = "ALL") => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.get("/api/india-district-summary", { params: { region } });
        return res.data;
      } catch {}
    }
    return buildLocalSummary(region);
  },

  predictRisk: async (inputs) => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.post("/api/predict", inputs);
        return res.data;
      } catch {}
    }
    const local = computeFactorAttribution({
      rainfallMm: inputs.rainfallMm,
      terrainSlopeDeg: inputs.slopeDeg,
      soilStability: inputs.soilStability,
      soilMoisture: inputs.soilMoisture,
      seismicIndex: inputs.seismicIndex,
      vegetationNdvi: inputs.vegetationNdvi,
      roadCutDisturbance: inputs.roadCutDisturbance,
    });
    return { success: true, prediction: local };
  },

  getTimeseries: async (params = {}) => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.get("/api/dataset/timeseries", { params });
        return res.data;
      } catch {}
    }
    try {
      let rows = await loadStaticTimeseries();
      const { region, state, districtId, season, limit = 50, offset = 0 } = params;
      if (region && region !== "ALL") rows = rows.filter((r) => r.region.toLowerCase() === region.toLowerCase());
      if (state && state !== "ALL") rows = rows.filter((r) => r.state.toLowerCase() === state.toLowerCase());
      if (districtId) rows = rows.filter((r) => Number(r.district_id) === Number(districtId));
      if (season && season !== "ALL") rows = rows.filter((r) => r.season === season);
      const off = Math.max(0, parseInt(offset, 10) || 0);
      const lim = Math.min(500, Math.max(1, parseInt(limit, 10) || 50));
      return {
        success: true,
        totalMatched: rows.length,
        totalDatasetRows: cachedTimeseriesRows?.length || indiaBundle.totalObservations,
        data: rows.slice(off, off + lim),
      };
    } catch {
      return {
        success: true,
        totalMatched: 0,
        totalDatasetRows: indiaBundle.totalObservations,
        data: [],
      };
    }
  },

  getHistoricalEvents: async (region = "ALL") => {
    if (API_BASE_URL) {
      try {
        const res = await apiClient.get("/api/dataset/historical", { params: { region } });
        return res.data;
      } catch {}
    }
    const rows =
      region && region !== "ALL"
        ? indiaBundle.historicalEvents.filter((e) => e.region.toLowerCase() === region.toLowerCase())
        : indiaBundle.historicalEvents;
    return { success: true, count: rows.length, data: rows };
  },

  getDownloadUrl: (filename) =>
    API_BASE_URL ? `${API_BASE_URL}/api/dataset/download/${filename}` : `/dataset/${filename}`,
};

export default bhukavachAPI;
