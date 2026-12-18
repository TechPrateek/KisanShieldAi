# KisanShield — Project Writeup

**Event:** WeMakeDevs Winter Hacks (Bharat Builds Tour × AWS Builder Center)

## Problem Statement
Smallholder farmers in India face severe crop losses from localized weather extremes—winter frost, terminal heat stress during wheat grain filling, unseasonal heavy rainfall, lodging winds, and prolonged dry spells. Generic weather apps do not map raw forecasts to specific crops or growth stages, rarely explain why an alert is issued, often lack Hindi/Devanagari support, and struggle on weak rural internet connections.

## Solution
**KisanShield** is a bilingual (English and Hindi) Progressive Web App backed by a serverless AWS architecture. It translates hyper-local Open-Meteo forecasts into stage-aware weather risk indicators across 8 major Indian crops (**Wheat, Rice, Potato, Mustard, Sugarcane, Tomato, Maize, and Onion**).

## AWS Architecture
- **AWS Amplify**: Frontend build configuration (`amplify.yml`) for static SPA + PWA hosting.
- **Amazon API Gateway (REST)**: CORS-enabled, rate-throttled `/api/*` endpoints.
- **AWS Lambda (Node.js 22 arm64)**: Serverless handlers (`WeatherFunction`, `RiskFunction`, `AssistantFunction`, `FarmsFunction`, `AlertsFunction`, `ScheduledWeatherCheckFunction`) provisioned via AWS SAM (`infrastructure/template.yaml`) with least-privilege IAM roles.
- **Amazon DynamoDB (`PAY_PER_REQUEST`)**: User-isolated farm records (`KisanShieldFarms`) and alert states (`KisanShieldAlerts`).
- **Amazon Bedrock**: Optional contextual guidance (`ConverseCommand`) when `ENABLE_BEDROCK=true`, paired with a deterministic rule-based local fallback.
- **Amazon SNS & EventBridge Scheduler**: Optional consent-based alerts (disabled by default to prevent unexpected charges).
- **Amazon CloudWatch**: Lambda log groups (14-day retention) and API Gateway metrics.

## Key Features
- **Explainable Risk Engine**: Every Green/Yellow/Orange/Red indicator exposes the exact forecast hour, observed reading, and illustrative crop-stage threshold.
- **Voice & Devanagari Accessibility**: High-contrast UI, zero-refresh English/Hindi switching, Web Speech API summaries, and voice input.
- **Offline-First & Low-Data Mode**: Service worker caching + stored last live forecast with clear `LIVE`, `CACHED`, and `DEMO` status labels and automatic reconnect retries.
- **Crop Comparison & Risk Simulator**: Compare exposure across crops side-by-side and explore hypothetical weather scenarios using sliders.

## Future Roadmap
- Integration with official IMD district Agromet advisories and pin-code KVK directories.
- Additional regional Indian languages (Punjabi, Marathi, Telugu, Bengali, Tamil).
- Cooperative / FPO dashboards with optional Amazon Cognito and field sensor telemetry.
