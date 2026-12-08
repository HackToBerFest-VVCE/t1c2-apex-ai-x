/**
 * BhuKavach AI — Pan-India Landslide & Terrain Intelligence Backend Server
 * 100% self-contained synthetic geospatial engine powered by local dataset/ files.
 * Zero external database dependencies required.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const http = require('http');
const riskService = require('./services/riskAssessmentService');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

const DATASET_DIR = path.resolve(__dirname, '../../dataset');
const BUNDLE_PATH = path.join(DATASET_DIR, 'india_dataset_bundle.json');
const TIMESERIES_CSV_PATH = path.join(DATASET_DIR, 'india_landslide_timeseries.csv');
const SAT_DIR = path.join(DATASET_DIR, 'satellite_imagery');

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());

// Static serving for satellite PNG rasters
if (fs.existsSync(SAT_DIR)) {
  app.use('/api/dataset/satellite', express.static(SAT_DIR));
}

// Load Pan-India dataset bundle in memory
let datasetBundle = {
  totalDistricts: 0,
  totalObservations: 0,
  totalHistoricalEvents: 0,
  totalSatelliteImages: 0,
  districts: [],
  historicalEvents: [],
  satelliteImages: [],
};

let timeseriesRows = [];

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function loadDatasets() {
  try {
    if (fs.existsSync(BUNDLE_PATH)) {
      datasetBundle = JSON.parse(fs.readFileSync(BUNDLE_PATH, 'utf-8'));
      console.log(`✅ Loaded ${datasetBundle.districts.length} Pan-India districts from india_dataset_bundle.json`);
    } else {
      console.warn('⚠️  Dataset bundle not found at:', BUNDLE_PATH);
    }

    if (fs.existsSync(TIMESERIES_CSV_PATH)) {
      const raw = fs.readFileSync(TIMESERIES_CSV_PATH, 'utf-8');
      const lines = raw.split(/\r?\n/).filter(Boolean);
      if (lines.length > 1) {
        const headers = parseCsvLine(lines[0]);
        timeseriesRows = lines.slice(1).map((line) => {
          const cols = parseCsvLine(line);
          const obj = {};
          headers.forEach((h, i) => {
            obj[h] = cols[i];
          });
          return obj;
        });
        console.log(`✅ Loaded ${timeseriesRows.length} time-series observation rows from india_landslide_timeseries.csv`);
      }
    }
  } catch (err) {
    console.error('❌ Error loading local dataset:', err.message);
  }
}

loadDatasets();

// =============================================================================
// HEALTH & INFO
// =============================================================================

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'BhuKavach AI Backend',
    version: '2.0.0',
    engine: 'LOCAL_SYNTHETIC_DATASET',
    timestamp: new Date().toISOString(),
    dataset: {
      districts: datasetBundle.districts.length,
      observations: timeseriesRows.length || datasetBundle.totalObservations,
      historicalEvents: datasetBundle.historicalEvents.length,
      satelliteImages: datasetBundle.satelliteImages.length,
    },
  });
});

app.get('/api', (req, res) => {
  res.json({
    name: 'BhuKavach AI API',
    version: '2.0.0',
    description: 'Pan-India Landslide Risk & Terrain Intelligence Platform',
    coverage: 'North, Northeast, East, West & South India',
    endpoints: [
      'GET /health',
      'GET /api/india-districts',
      'GET /api/india-districts/:districtId',
      'GET /api/india-district-summary',
      'POST /api/predict',
      'GET /api/dataset/overview',
      'GET /api/dataset/timeseries',
      'GET /api/dataset/historical',
      'GET /api/dataset/satellite/:filename',
      'GET /api/dataset/download/:filename',
    ],
  });
});

// =============================================================================
// PAN-INDIA DISTRICT ENDPOINTS
// =============================================================================

app.get('/api/india-districts', (req, res) => {
  const { region, state, riskLevel, search } = req.query;
  let rows = [...datasetBundle.districts];

  if (region && region !== 'ALL') {
    rows = rows.filter((d) => d.region.toLowerCase() === region.toLowerCase());
  }
  if (state && state !== 'ALL') {
    rows = rows.filter((d) => d.state.toLowerCase() === state.toLowerCase());
  }
  if (riskLevel && riskLevel !== 'ALL') {
    rows = rows.filter((d) => d.risk_level.toLowerCase() === riskLevel.toLowerCase());
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter((d) =>
      `${d.district} ${d.state} ${d.region} ${d.geological_zone}`.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: rows.length,
    totalCount: datasetBundle.districts.length,
    data: rows,
    source: 'dataset/india_landslide_districts.csv',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/india-districts/:districtId', (req, res) => {
  const id = parseInt(req.params.districtId, 10);
  const district = datasetBundle.districts.find(
    (d) => d.district_id === id || d.slug === req.params.districtId
  );

  if (!district) {
    return res.status(404).json({ success: false, error: 'District not found' });
  }

  const tile = datasetBundle.satelliteImages.find((t) => t.id === district.satellite_tile_id) || null;
  const recentSeries = timeseriesRows
    .filter((r) => Number(r.district_id) === district.district_id)
    .slice(-16);

  res.json({
    success: true,
    data: district,
    satelliteTile: tile,
    timeseries: recentSeries,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/india-district-summary', (req, res) => {
  const { region } = req.query;
  const districts = region && region !== 'ALL'
    ? datasetBundle.districts.filter((d) => d.region.toLowerCase() === region.toLowerCase())
    : datasetBundle.districts;

  const totalDistricts = districts.length;
  const statesSet = new Set(districts.map((d) => d.state));
  const regionsSet = new Set(districts.map((d) => d.region));

  const avg = (arr, key) =>
    arr.length ? arr.reduce((acc, item) => acc + Number(item[key] || 0), 0) / arr.length : 0;

  const riskOrder = ['EXTREME', 'VERY_HIGH', 'HIGH', 'MODERATE', 'LOW'];
  const riskDistribution = riskOrder.map((level) => ({
    level,
    count: districts.filter((d) => d.risk_level === level).length,
  }));

  const stateMap = {};
  const regionMap = {};
  districts.forEach((d) => {
    if (!stateMap[d.state]) {
      stateMap[d.state] = { state: d.state, region: d.region, items: [] };
    }
    stateMap[d.state].items.push(d);

    if (!regionMap[d.region]) {
      regionMap[d.region] = { region: d.region, items: [] };
    }
    regionMap[d.region].items.push(d);
  });

  const stateDistribution = Object.values(stateMap)
    .map((entry) => ({
      state: entry.state,
      region: entry.region,
      districtCount: entry.items.length,
      avgRiskScore: Number(avg(entry.items, 'risk_score').toFixed(2)),
      highRiskCount: entry.items.filter((x) => ['EXTREME', 'VERY_HIGH'].includes(x.risk_level)).length,
    }))
    .sort((a, b) => b.avgRiskScore - a.avgRiskScore);

  const regionDistribution = Object.values(regionMap)
    .map((entry) => ({
      region: entry.region,
      districtCount: entry.items.length,
      statesCount: new Set(entry.items.map((x) => x.state)).size,
      avgRiskScore: Number(avg(entry.items, 'risk_score').toFixed(2)),
      avgRainfall: Math.round(avg(entry.items, 'rainfall_mm')),
      extremeOrVeryHigh: entry.items.filter((x) => ['EXTREME', 'VERY_HIGH'].includes(x.risk_level)).length,
    }))
    .sort((a, b) => b.avgRiskScore - a.avgRiskScore);

  const topHighRiskDistricts = [...districts]
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 12);

  res.json({
    success: true,
    summary: {
      totalDistricts,
      totalStates: statesSet.size,
      totalRegions: regionsSet.size,
      totalObservations: timeseriesRows.length || datasetBundle.totalObservations,
      averageRainfall: Math.round(avg(districts, 'rainfall_mm')),
      averageSlope: Number(avg(districts, 'terrain_slope_deg').toFixed(1)),
      averageSoilStability: Math.round(avg(districts, 'soil_stability_index')),
      averageRiskScore: Number(avg(districts, 'risk_score').toFixed(2)),
    },
    riskDistribution,
    regionDistribution,
    stateDistribution,
    topHighRiskDistricts,
    timestamp: new Date().toISOString(),
  });
});

// =============================================================================
// INTERACTIVE FACTOR PREDICTION ENDPOINT
// =============================================================================

app.post('/api/predict', (req, res) => {
  const result = riskService.assess(req.body || {});
  res.json({
    success: true,
    prediction: result,
  });
});

// =============================================================================
// DATASET & SATELLITE REPOSITORY ENDPOINTS
// =============================================================================

app.get('/api/dataset/overview', (req, res) => {
  const files = [
    'india_landslide_districts.csv',
    'india_landslide_timeseries.csv',
    'historical_landslides_india.csv',
    'india_dataset_bundle.json',
  ].map((name) => {
    const p = path.join(DATASET_DIR, name);
    const exists = fs.existsSync(p);
    return {
      name,
      exists,
      sizeBytes: exists ? fs.statSync(p).size : 0,
      downloadUrl: `/api/dataset/download/${name}`,
    };
  });

  res.json({
    success: true,
    stats: {
      totalDistricts: datasetBundle.districts.length,
      totalObservations: timeseriesRows.length || datasetBundle.totalObservations,
      totalHistoricalEvents: datasetBundle.historicalEvents.length,
      totalSatelliteImages: datasetBundle.satelliteImages.length,
    },
    files,
    satelliteImages: datasetBundle.satelliteImages,
  });
});

app.get('/api/dataset/timeseries', (req, res) => {
  const { region, state, districtId, season, limit = 100, offset = 0 } = req.query;
  let rows = timeseriesRows;

  if (region && region !== 'ALL') {
    rows = rows.filter((r) => r.region.toLowerCase() === region.toLowerCase());
  }
  if (state && state !== 'ALL') {
    rows = rows.filter((r) => r.state.toLowerCase() === state.toLowerCase());
  }
  if (districtId) {
    rows = rows.filter((r) => Number(r.district_id) === Number(districtId));
  }
  if (season && season !== 'ALL') {
    rows = rows.filter((r) => r.season === season);
  }

  const off = Math.max(0, parseInt(offset, 10) || 0);
  const lim = Math.min(500, Math.max(1, parseInt(limit, 10) || 100));

  res.json({
    success: true,
    totalMatched: rows.length,
    totalDatasetRows: timeseriesRows.length,
    offset: off,
    limit: lim,
    data: rows.slice(off, off + lim),
  });
});

app.get('/api/dataset/historical', (req, res) => {
  const { region } = req.query;
  const rows = region && region !== 'ALL'
    ? datasetBundle.historicalEvents.filter((e) => e.region.toLowerCase() === region.toLowerCase())
    : datasetBundle.historicalEvents;
  res.json({
    success: true,
    count: rows.length,
    data: rows,
  });
});

app.get('/api/dataset/download/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  const fullPath = path.join(DATASET_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, error: 'Dataset file not found' });
  }
  res.download(fullPath, safeName);
});

// Alerts stub endpoint (Alerts feature will be added soon)
app.get('/api/alerts/status', (req, res) => {
  res.json({
    success: true,
    status: 'COMING_SOON',
    message: 'Real-time multi-channel landslide alerts will be added soon.',
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

server.listen(PORT, () => {
  console.log('='.repeat(64));
  console.log('🛡️  BhuKavach AI — Pan-India Landslide Intelligence Backend');
  console.log('='.repeat(64));
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 Coverage: ${datasetBundle.districts.length} districts across All India`);
  console.log(`📈 Telemetry Rows: ${timeseriesRows.length} observations`);
  console.log(`🛰️  Satellite Imagery: ${datasetBundle.satelliteImages.length} raster tiles`);
  console.log('='.repeat(64));
});
