"""
BhuKavach AI - Pan-India Landslide Dataset Loader & Synthetic Summary
Zero external DB dependencies. Reads directly from dataset/ CSV files.
"""

import csv
import os

DATASET_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dataset")


def load_pan_india_districts():
    """Load the 174-district Pan-India landslide dataset."""
    path = os.path.join(DATASET_DIR, "india_landslide_districts.csv")
    with open(path, "r", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def load_timeseries_sample(limit=500):
    """Load rows from the 8,352-row Pan-India time-series CSV."""
    path = os.path.join(DATASET_DIR, "india_landslide_timeseries.csv")
    rows = []
    with open(path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for i, row in enumerate(reader):
            if limit and i >= limit:
                break
            rows.append(row)
    return rows


if __name__ == "__main__":
    districts = load_pan_india_districts()
    ts = load_timeseries_sample(limit=None)
    print(f"BhuKavach AI Dataset Loaded: {len(districts)} districts, {len(ts)} time-series observations")
