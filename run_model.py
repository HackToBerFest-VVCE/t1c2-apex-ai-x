#!/usr/bin/env python3
"""
BhuKavach AI - Pan-India Landslide Risk Verification Runner
Reads dataset/ CSVs and prints regional + factor attribution summary.
"""

from collections import Counter, defaultdict
from ml.synthetic_data import load_pan_india_districts, load_timeseries_sample


def main():
    districts = load_pan_india_districts()
    observations = load_timeseries_sample(limit=None)

    print("=" * 68)
    print("BhuKavach AI - Pan-India Landslide Risk & Factor Attribution Summary")
    print("=" * 68)
    print(f"Districts covered : {len(districts)}")
    print(f"States/UTs covered: {len(set(d['state'] for d in districts))}")
    print(f"Regions covered   : {', '.join(sorted(set(d['region'] for d in districts)))}")
    print(f"Telemetry rows    : {len(observations)}")

    by_region = defaultdict(list)
    for d in districts:
        by_region[d["region"]].append(float(d["risk_score"]))

    print("\nRegional Average Risk Scores:")
    for region, scores in sorted(by_region.items(), key=lambda x: -sum(x[1]) / len(x[1])):
        print(f"  - {region:<10}: {len(scores):>3} districts | avg risk {sum(scores)/len(scores):.2f}")

    levels = Counter(d["risk_level"] for d in districts)
    print("\nRisk Level Distribution:")
    for lvl in ["EXTREME", "VERY_HIGH", "HIGH", "MODERATE", "LOW"]:
        print(f"  - {lvl:<10}: {levels.get(lvl, 0)}")

    top5 = sorted(districts, key=lambda d: -float(d["risk_score"]))[:5]
    print("\nTop 5 Highest-Risk Districts:")
    for d in top5:
        print(
            f"  - {d['district']}, {d['state']} ({d['region']}): "
            f"{d['risk_score']} [{d['risk_level']}] | Dominant: {d['dominant_factor']}"
        )


if __name__ == "__main__":
    main()
