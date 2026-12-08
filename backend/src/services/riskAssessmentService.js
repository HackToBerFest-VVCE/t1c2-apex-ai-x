/**
 * BhuKavach AI — Risk Assessment & Factor Attribution Service
 * Transparent, physically grounded Pan-India landslide risk calculator.
 */

const WEIGHTS = {
  rainfall: 0.28,
  slope: 0.24,
  soil: 0.20,
  seismic: 0.12,
  vegetation: 0.10,
  anthropogenic: 0.06,
};

function classifyRisk(score) {
  if (score >= 78) return 'EXTREME';
  if (score >= 63) return 'VERY_HIGH';
  if (score >= 47) return 'HIGH';
  if (score >= 32) return 'MODERATE';
  return 'LOW';
}

function assess({
  rainfallMm = 180,
  slopeDeg = 35,
  soilStability = 50,
  soilMoisture = 60,
  seismicIndex = 45,
  vegetationNdvi = 55,
  roadCutDisturbance = 50,
} = {}) {
  const nRain = Math.min(100, Math.max(0, (Number(rainfallMm) / 320) * 100));
  const nSlope = Math.min(100, Math.max(0, (Number(slopeDeg) / 55) * 100));
  const nSoil = Math.min(100, Math.max(0, (100 - Number(soilStability)) * 0.62 + Number(soilMoisture) * 0.38));
  const nSeismic = Math.min(100, Math.max(0, Number(seismicIndex)));
  const nVeg = Math.min(100, Math.max(0, 100 - Number(vegetationNdvi)));
  const nRoad = Math.min(100, Math.max(0, Number(roadCutDisturbance)));

  const points = {
    rainfall: Number((nRain * WEIGHTS.rainfall).toFixed(2)),
    slope: Number((nSlope * WEIGHTS.slope).toFixed(2)),
    soil: Number((nSoil * WEIGHTS.soil).toFixed(2)),
    seismic: Number((nSeismic * WEIGHTS.seismic).toFixed(2)),
    vegetation: Number((nVeg * WEIGHTS.vegetation).toFixed(2)),
    anthropogenic: Number((nRoad * WEIGHTS.anthropogenic).toFixed(2)),
  };

  const totalRaw =
    points.rainfall +
    points.slope +
    points.soil +
    points.seismic +
    points.vegetation +
    points.anthropogenic;

  const riskScore = Number(Math.min(100, Math.max(5, totalRaw)).toFixed(2));
  const riskLevel = classifyRisk(riskScore);

  const labels = {
    rainfall: 'Rainfall Intensity (72h)',
    slope: 'Terrain Slope Gradient',
    soil: 'Soil Instability & Pore Pressure',
    seismic: 'Seismic Hazard (BIS Zone)',
    vegetation: 'Vegetation Loss (Inverse NDVI)',
    anthropogenic: 'Road-Cut & Drainage Stress',
  };

  const factors = Object.keys(WEIGHTS)
    .map((key) => ({
      key,
      label: labels[key],
      weightPct: Math.round(WEIGHTS[key] * 100),
      points: points[key],
      sharePct: riskScore > 0 ? Number(((points[key] / riskScore) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.points - a.points);

  return {
    riskScore,
    riskLevel,
    dominantFactor: factors[0].label,
    factors,
    confidencePct: Number(Math.min(97.5, Math.max(78, 84 + (riskScore / 100) * 9)).toFixed(1)),
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  WEIGHTS,
  classifyRisk,
  assess,
};
