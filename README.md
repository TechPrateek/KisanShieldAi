# KisanShield

Weather risk intelligence and bilingual (English / Hindi) crop protection platform for Indian farmers, built for AWS Winter Hacks 2026 (`wemakedevs.org/aws/winter`).

## Overview

KisanShield helps growers track hyper-local weather conditions across Indian villages and districts, evaluate crop-stage weather exposure (frost, heat stress, heavy rainfall, strong winds, and water stress), and review non-chemical precautionary guidance in English or Hindi—including offline caching and low-data support for rural networks.

## Core Capabilities

- **Weather Dashboard & 7-Day Forecast**: Search Indian locations via Open-Meteo Geocoding or use browser GPS. Displays temperature, feels-like temperature, humidity, wind speed, rain probability, soil temperature and moisture (when available), sunrise/sunset, 24-hour charts, and 7-day daily outlooks.
- **Crop Risk Engine**: Evaluates **Wheat, Rice, Potato, Mustard, Sugarcane, Tomato, Maize, and Onion** across **5 growth stages** with Green / Yellow / Orange / Red indicators and exact forecast triggers. Thresholds are illustrative agrometeorological heuristics rather than calibrated crop damage models.
- **Farming Assistant (Amazon Bedrock + Rule-Based Fallback)**: Provides weather explanations, precautionary steps, monitoring checklists, and questions to ask local Krishi Vigyan Kendra (KVK) experts. Uses Amazon Bedrock when `ENABLE_BEDROCK=true`, and falls back to deterministic local rules otherwise.
- **My Farms**: Add, edit, delete, and monitor multiple plots using browser `localStorage` in Guest Mode or user-isolated Amazon DynamoDB in Cloud Mode.
- **Alert Center & Optional SNS**: Tracks weather alerts with read/unread state, type filters, preferences, and optional consent-based Amazon SNS email subscriptions (disabled by default).
- **Voice, Comparison & Simulator**: Includes Web Speech API summaries and voice input, multi-crop exposure comparison, a hypothetical weather risk simulator, and a Greater Noida demo dataset.
- **Offline PWA**: Service worker app-shell caching, cached last live forecast with clear `LIVE`, `CACHED`, and `DEMO` indicators, Low-Data Mode, and automatic reconnect retries.

## Repository Structure

```text
KisanShield/
├── frontend/                # React, TypeScript, Vite, Tailwind CSS, PWA
│   ├── public/              # manifest.webmanifest, sw.js, icon.svg
│   └── src/
│       ├── components/      # UI primitives, charts, weather icons, search bar
│       ├── pages/           # Landing, Dashboard, Farms, Forecast, Assistant, Alerts, Advisory, Settings
│       ├── hooks/           # Speech synthesis/recognition and connectivity hooks
│       ├── services/        # API client and local cache layer
│       ├── utils/           # Risk engine and Greater Noida sample dataset
│       ├── locales/         # English and Hindi UI strings
│       └── types/           # TypeScript interfaces
├── backend/
│   ├── functions/           # AWS Lambda handlers (weather, risk, assistant, farms, alerts, scheduledCheck)
│   ├── services/            # Open-Meteo, Bedrock, DynamoDB, SNS, and validation helpers
│   ├── risk-engine/         # Shared crop risk evaluation module
│   ├── tests/               # Node.js test suite
│   └── local-server.js      # Local HTTP server wrapping Lambda handlers
├── infrastructure/
│   └── template.yaml        # AWS SAM template
├── docs/                    # Architecture, cost, demo script, and project summary
├── amplify.yml              # AWS Amplify monorepo build spec
├── .env.example
└── LICENSE
```

## Local Setup

Prerequisites: Node.js 20+ and npm.

1. Copy environment defaults (optional for local mode):
   ```bash
   cp .env.example .env
   ```

2. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. Start the backend API (`http://127.0.0.1:3001`) and frontend (`http://localhost:5173`) in separate terminals:
   ```bash
   cd backend
   npm run dev
   ```
   ```bash
   cd frontend
   npm run dev
   ```

## Tests & Production Build

```bash
cd backend && npm test
cd ../frontend && npm test
npm run build
```

## Environment Variables

See [`.env.example`](.env.example) for all configuration flags:
- `PORT`: Local API server port (`3001`).
- `AWS_REGION`: AWS region (`ap-south-1`).
- `ENABLE_BEDROCK`: Enable Amazon Bedrock invocations (`false` by default).
- `BEDROCK_MODEL_ID`: Bedrock model ID (e.g., `apac.amazon.nova-lite-v1:0`).
- `ENABLE_DYNAMODB`: Persist farms and alerts in DynamoDB (`false` locally, `true` in SAM).
- `ENABLE_SNS`: Enable optional SNS email subscriptions (`false` by default).
- `VITE_API_BASE_URL`: Deployed API Gateway URL for production frontend builds.

## AWS Deployment & Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Cost Estimate & Cleanup](docs/COST_AND_CLEANUP.md)
- [Demo Walkthrough](docs/DEMO_SCRIPT.md)
- [Project Writeup](docs/HACKATHON_SUBMISSION.md)

## Data Attribution & Disclaimer

Weather forecasts and geocoding are powered by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) and [GeoNames](https://www.geonames.org/). Risk indicators are illustrative weather-exposure heuristics only; consult local IMD Agromet advisories and your nearest Krishi Vigyan Kendra (KVK) before making major agricultural decisions.
