# KisanShield — 3-Minute Demo Walkthrough

## 0:00 – 0:25 | Problem & Landing Page
- Show the landing page (`Protect Your Crops Before Weather Strikes`).
- Explain the gap: sudden frost, heatwaves, unseasonal rain, and strong winds damage Indian crops, while generic weather apps lack crop-stage context, Hindi clarity, and offline resilience.
- Click **Try Live Demo**.

## 0:25 – 1:05 | Dashboard, Morning Briefing & Explainable Risks
- Highlight the `DEMO · SAMPLE DATA` badge for the Greater Noida winter scenario (`1.0°C` overnight low).
- Play the **Smart Morning Briefing** audio summary via Web Speech API.
- Expand **Why was this triggered?** on a risk card to show exact thresholds, forecast hour in IST, and growth-stage sensitivity.
- Switch to **हिन्दी** without reloading the page.

## 1:05 – 1:45 | Live Weather Search & My Farms (DynamoDB)
- Search `Meerut` to fetch live Open-Meteo weather and soil data (`LIVE FORECAST` badge).
- Open **My Farms**, add/view a plot, and show Cloud Mode syncing records to DynamoDB (`KisanShieldFarms-dev`).

## 1:45 – 2:20 | Farming Assistant & Hypothetical Risk Simulator
- Open **AI Assistant**, run `"मेरी आलू की फसल को पाले का खतरा है क्या?"`, and review the weather explanation, precautions, and KVK questions.
- Open **Crop Advisory** to show multi-crop comparison and the hypothetical weather risk simulator sliders.

## 2:20 – 3:00 | AWS Architecture & Cloud Verification
- Show `infrastructure/template.yaml` and deployed AWS resources:
  - API Gateway (`kisanshield-api-dev`)
  - DynamoDB (`KisanShieldFarms-dev`) item created from My Farms
  - CloudWatch Logs (`/aws/lambda/...`) showing live Lambda invocations
