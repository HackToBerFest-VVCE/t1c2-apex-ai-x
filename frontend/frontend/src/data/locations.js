import indiaBundle from "./indiaDataset.json";
import { computeFactorAttribution, normalizeRiskLabel } from "@/lib/risk";

const SATELLITE_MAP = Object.fromEntries(
  (indiaBundle.satelliteImages || []).map((img) => [img.id, img])
);

function buildHistory(baseScore, seed) {
  const dates = ["27 Apr", "28 Apr", "29 Apr", "30 Apr", "01 May", "02 May", "03 May"];
  const offsets = [-16, -13, -10, -7, -4, -2, 0];
  return dates.map((date, i) => {
    const jitter = ((seed * (i + 3)) % 5) - 2;
    const score = Math.max(8, Math.min(99, Math.round(baseScore + offsets[i] + (i === 6 ? 0 : jitter))));
    return { date, score };
  });
}

function buildRecommendations(dominantFactor, region) {
  const base = [
    `Prioritize ${dominantFactor.toLowerCase()} mitigation sensors and drainage inspection`,
    "Track 24h & 72h IMD rainfall accumulation against saturation thresholds",
    "Inspect vulnerable ghat/hill highway cuts and clear blocked culverts",
    "Pre-stage earthmoving equipment and mark alternate evacuation routes",
  ];
  if (region === "North") {
    base.push("Monitor freeze-thaw rockfall fractures and river-toe erosion along Himalayan valleys");
  } else if (region === "South" || region === "West") {
    base.push("Inspect saprolite/laterite escarpment cracks and estate drainage channels");
  } else {
    base.push("Coordinate District Disaster Management Authority (DDMA) field patrol alerts");
  }
  return base;
}

export const LOCATIONS = (indiaBundle.districts || []).map((d) => {
  const attribution = computeFactorAttribution({
    rainfallMm: d.rainfall_mm,
    terrainSlopeDeg: d.terrain_slope_deg,
    soilStability: d.soil_stability_index,
    soilMoisture: d.soil_moisture_pct,
    seismicIndex: d.seismic_activity_index,
    vegetationNdvi: d.vegetation_ndvi_pct,
    roadCutDisturbance: d.road_cut_disturbance,
  });

  const riskLevel = normalizeRiskLabel(d.risk_level);
  const tile = SATELLITE_MAP[d.satellite_tile_id] || null;

  return {
    id: d.slug,
    districtId: d.district_id,
    name: d.district,
    state: d.state,
    region: d.region,
    latitude: d.latitude,
    longitude: d.longitude,
    elevationM: d.elevation_m,
    geologicalZone: d.geological_zone,
    monsoonRegime: d.monsoon_regime,
    riskLevel,
    rawRiskLevel: d.risk_level,
    riskScore: Number(d.risk_score),
    dominantFactor: d.dominant_factor,
    confidencePct: d.confidence_pct,

    // Physical readings
    rainfallMm: d.rainfall_mm,
    antecedentRain7d: d.antecedent_rain_7d_mm,
    soilMoisture: d.soil_moisture_pct,
    terrainSlopeDeg: d.terrain_slope_deg,
    soilStability: d.soil_stability_index,
    seismicIndex: d.seismic_activity_index,
    vegetationNdvi: d.vegetation_ndvi_pct,
    roadCutDisturbance: d.road_cut_disturbance,
    drainageDensity: d.drainage_density,

    // Normalized 0-100 values for legacy FactorRow compatibility
    rainfall: d.norm_rainfall,
    slopeGradient: d.norm_slope,
    landCoverChange: d.norm_vegetation,
    earthquakeRisk: d.norm_seismic,

    // Detailed 6-factor attribution
    factors: attribution.factors,

    // Impact metrics
    roads: d.roads_at_risk,
    villages: d.villages_at_risk,
    infrastructure: d.infrastructure_at_risk,
    population: d.population_exposed,

    summary: d.summary,
    satelliteTile: tile,
    history: buildHistory(d.risk_score, d.district_id),
    recommendations: buildRecommendations(d.dominant_factor, d.region),
  };
});

export const SATELLITE_IMAGES = (indiaBundle.satelliteImages || [])
  .slice(0, 10)
  .map((img, index) => ({
    ...img,
    filename:
      index === 0
        ? "Gemini_Generated_Image_136rn0136rn0136r.png"
        : `Gemini_Generated_Image_136rn0136rn0136r (${index}).png`,
    publicUrl: `/satellite/satellite_image_${String(index + 1).padStart(2, "0")}.jpg`,
  }));

export const DATASET_META = {
  totalDistricts: indiaBundle.totalDistricts,
  totalObservations: indiaBundle.totalObservations,
  totalHistoricalEvents: indiaBundle.totalHistoricalEvents,
  totalSatelliteImages: indiaBundle.totalSatelliteImages,
};

export const HISTORICAL_EVENTS = indiaBundle.historicalEvents || [];

export const REGIONS = ["All", "North", "Northeast", "East", "West", "South"];

export const REGION_PRESETS = {
  All: { label: "All India", center: [22.4, 82.8], zoom: 5 },
  North: { label: "North (Himalayas)", center: [31.6, 77.2], zoom: 7 },
  Northeast: { label: "Northeast India", center: [25.8, 92.9], zoom: 7 },
  East: { label: "East India", center: [23.2, 85.5], zoom: 6 },
  West: { label: "West (Sahyadri)", center: [18.5, 73.6], zoom: 7 },
  South: { label: "South (Western Ghats)", center: [11.9, 76.6], zoom: 7 },
};

export const getLocation = (id) =>
  LOCATIONS.find((l) => l.id === id || String(l.districtId) === String(id)) || LOCATIONS[0];

export const FACTOR_META = [
  { key: "rainfall", label: "Rainfall (72h)", icon: "CloudRain", color: "#38BDF8" },
  { key: "slopeGradient", label: "Slope Gradient", icon: "TrendingUp", color: "#FACC15" },
  { key: "soilMoisture", label: "Soil Moisture", icon: "Droplet", color: "#F97316" },
  { key: "earthquakeRisk", label: "Seismic Hazard", icon: "Activity", color: "#A855F7" },
  { key: "landCoverChange", label: "Vegetation Loss", icon: "Leaf", color: "#4ADE80" },
];

export const STATE_LABELS = [
  { name: "Jammu & Kashmir", lat: 33.6, lng: 75.0 },
  { name: "Himachal Pradesh", lat: 31.8, lng: 77.2 },
  { name: "Uttarakhand", lat: 30.1, lng: 79.1 },
  { name: "Sikkim", lat: 27.5, lng: 88.5 },
  { name: "Arunachal Pradesh", lat: 28.0, lng: 94.3 },
  { name: "Assam", lat: 26.1, lng: 92.8 },
  { name: "Meghalaya", lat: 25.5, lng: 91.3 },
  { name: "West Bengal Hills", lat: 27.0, lng: 88.2 },
  { name: "Maharashtra (Sahyadri)", lat: 18.4, lng: 73.5 },
  { name: "Kerala", lat: 10.6, lng: 76.4 },
  { name: "Karnataka (Malnad)", lat: 13.3, lng: 75.5 },
  { name: "Tamil Nadu (Nilgiris)", lat: 11.1, lng: 77.0 },
  { name: "Andhra (Eastern Ghats)", lat: 18.0, lng: 82.8 },
  { name: "Odisha", lat: 19.3, lng: 83.4 },
];
