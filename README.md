# BhuKavach AI

### Pan-India landslide risk & terrain intelligence

BhuKavach AI brings district-level landslide risk indicators, contributing factors, and terrain imagery together in one interactive platform. Explore coverage across **174 districts and 24 states/UTs** in North, Northeast, East, West, and South India.

<p align="center">
  <a href="https://bhukavach-ai.vercel.app/login"><strong>🌐 Open the live app</strong></a>
  &nbsp;·&nbsp;
  <a href="#getting-started"><strong>Run it locally</strong></a>
</p>

---

## What you can explore

- **India-wide risk map** — browse districts and move between regional views.
- **Risk factor attribution** — inspect rainfall, slope, soil moisture, seismic hazard, vegetation, and road/drainage factors.
- **What-if analysis** — adjust factor inputs and see how the assessment changes.
- **Dataset explorer** — browse and download the included datasets and view terrain imagery.
- **Local-first data** — the app uses the bundled dataset and runs without an external database.

> **Note:** Risk values and telemetry are provided for demonstration and exploration. They are not official warnings or a substitute for government advisories or expert assessment.

## Coverage and data

| Resource | Included data |
| --- | --- |
| Districts | 174 districts across 24 states/UTs |
| Telemetry | 8,352 seasonal and station observations |
| Historical events | 32 documented landslide events |
| Terrain imagery | 12 image layers, with a manifest |

The datasets and their field descriptions are in [`dataset/`](dataset/). The Python runner can print a local coverage and risk summary.

## Project layout

```text
.
├── backend/                 # Express API
├── dataset/                 # CSV/JSON datasets and terrain imagery
├── frontend/frontend/       # React web application
├── ml/                      # Dataset loading and risk model
├── requirements.txt         # Python dependencies
└── run_model.py             # Dataset summary runner
```

## Getting started

### Requirements

- Node.js and npm
- Python 3

### Start the API

```bash
cd backend
npm install
npm start
```

The API starts at `http://localhost:5000`.

### Start the web app

In another terminal:

```bash
cd frontend/frontend
npm install
npm start
```

The development app runs at `http://localhost:3000`. To use a non-default API URL, set `REACT_APP_API_BASE_URL` in `frontend/frontend/.env`.

### Run the dataset summary

From the project root:

```bash
python run_model.py
```

## Technology

- **Frontend:** React, Tailwind CSS, Leaflet, and Recharts
- **API:** Node.js and Express
- **Data & analysis:** CSV/JSON datasets and Python
- **Deployment:** [Vercel](https://bhukavach-ai.vercel.app/login)

---

<p align="center">
  <strong>BhuKavach AI</strong> · Built to make landslide risk information easier to explore.
</p>
