"""
BhuKavach AI - Pan-India Landslide Risk & Factor Attribution Model
Pure-Python implementation with optional scikit-learn verification.
"""

FACTOR_WEIGHTS = {
    "rainfall": 0.28,
    "slope": 0.24,
    "soil": 0.20,
    "seismic": 0.12,
    "vegetation": 0.10,
    "anthropogenic": 0.06,
}


def classify_risk(score: float) -> str:
    if score >= 78:
        return "EXTREME"
    if score >= 63:
        return "VERY_HIGH"
    if score >= 47:
        return "HIGH"
    if score >= 32:
        return "MODERATE"
    return "LOW"


def predict_with_factors(
    rainfall_mm: float,
    terrain_slope_deg: float,
    soil_stability_index: float,
    soil_moisture_pct: float,
    seismic_activity_index: float,
    vegetation_ndvi_pct: float,
    road_cut_disturbance: float,
) -> dict:
    """Predict risk score (0-100) and return per-factor point and percentage contributions."""
    n_rain = min(100.0, max(0.0, (rainfall_mm / 320.0) * 100.0))
    n_slope = min(100.0, max(0.0, (terrain_slope_deg / 55.0) * 100.0))
    n_soil = min(100.0, max(0.0, (100.0 - soil_stability_index) * 0.62 + soil_moisture_pct * 0.38))
    n_seis = min(100.0, max(0.0, seismic_activity_index))
    n_veg = min(100.0, max(0.0, 100.0 - vegetation_ndvi_pct))
    n_road = min(100.0, max(0.0, road_cut_disturbance))

    points = {
        "Rainfall Intensity (72h)": round(n_rain * FACTOR_WEIGHTS["rainfall"], 2),
        "Terrain Slope Gradient": round(n_slope * FACTOR_WEIGHTS["slope"], 2),
        "Soil Instability & Pore Pressure": round(n_soil * FACTOR_WEIGHTS["soil"], 2),
        "Seismic Hazard": round(n_seis * FACTOR_WEIGHTS["seismic"], 2),
        "Vegetation Loss": round(n_veg * FACTOR_WEIGHTS["vegetation"], 2),
        "Road-Cut & Drainage Stress": round(n_road * FACTOR_WEIGHTS["anthropogenic"], 2),
    }

    score = round(min(100.0, max(5.0, sum(points.values()))), 2)
    dominant = max(points.items(), key=lambda x: x[1])[0]
    shares = {k: round((v / score) * 100.0, 1) if score > 0 else 0.0 for k, v in points.items()}

    return {
        "risk_score": score,
        "risk_level": classify_risk(score),
        "dominant_factor": dominant,
        "factor_points": points,
        "factor_share_pct": shares,
    }
