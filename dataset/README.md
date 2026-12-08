# BhuKavach AI — Pan-India Landslide & Terrain Dataset

This folder contains the complete, self-contained **Pan-India Landslide Susceptibility & Multi-Factor Telemetry Dataset** spanning **North, Northeast, East, West, and South India** (174 districts across 24 states/UTs).

## Contents

| File | Rows / Items | Description |
|------|--------------|-------------|
| `india_landslide_districts.csv` | **174 districts** | Master geospatial & risk dataset across 24 states/UTs in North, Northeast, East, West, and South India, including exact per-factor risk point attributions. |
| `india_landslide_timeseries.csv` | **8,352 observations** | High-volume seasonal & telemetry station time-series (48 snapshots per district across Winter, Pre-Monsoon, SW Monsoon Onset/Peak, Post/NE Monsoon). |
| `historical_landslides_india.csv` | **32 major events** | Documented historical Indian landslide events (Wayanad 2024, Irshalwadi 2023, Joshimath 2023, Sikkim 2023, Malin 2014, Kedarnath 2013, Nilgiris 2009, etc.). |
| `india_dataset_bundle.json` | Full JSON export | Consolidated JSON bundle consumed by the backend and frontend engines. |
| `satellite_imagery/` | **12 PNG rasters + `manifest.json`** | Multi-spectral DEM elevation, Sentinel-1 InSAR interferograms, GPM rainfall radar, Sentinel-2 NDVI vegetation, SMAP soil moisture, and slope gradient rasters across all Indian zones. |

## Risk Score & Factor Attribution Formula (0–100 Scale)

Each district's risk score is computed transparently as the sum of 6 physically grounded factor contributions:

| Factor | Weight | Physical Basis |
|--------|--------|----------------|
| **Rainfall Intensity (72h)** | 28% | `min(100, rainfall_mm / 320 * 100) * 0.28` |
| **Terrain Slope Gradient** | 24% | `min(100, terrain_slope_deg / 55 * 100) * 0.24` |
| **Soil Instability & Pore Saturation** | 20% | `((100 - soil_stability_index) * 0.62 + soil_moisture_pct * 0.38) * 0.20` |
| **Seismic Hazard (BIS Zone)** | 12% | `seismic_activity_index * 0.12` |
| **Vegetation Loss (Inverse NDVI)** | 10% | `(100 - vegetation_ndvi_pct) * 0.10` |
| **Road-Cut & Drainage Stress** | 6% | `road_cut_disturbance * 0.06` |

Risk classification thresholds:
- **EXTREME**: ≥ 78
- **VERY_HIGH**: 63 – 77.99
- **HIGH**: 47 – 62.99
- **MODERATE**: 32 – 46.99
- **LOW**: < 32
