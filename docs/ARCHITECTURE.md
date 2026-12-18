# KisanShield — AWS Serverless Architecture

## High-Level Flow

```
Farmer Browser / PWA (React + Vite + Tailwind + Offline Cache)
   │
   ├──► AWS Amplify Hosting (Static SPA + Service Worker + Manifest)
   │
   └──► Amazon API Gateway (CORS + Throttling: 10 req/s, Burst 25)
           │
           ├──► WeatherFunction (Lambda, Node 22 arm64)
           │       └──► Open-Meteo Forecast & Geocoding API (Asia/Kolkata)
           │
           ├──► RiskFunction (Lambda)
           │       └──► Deterministic 8-Crop, 5-Stage Risk Engine
           │
           ├──► AssistantFunction (Lambda)
           │       ├──► Amazon Bedrock (Converse API, optional ENABLE_BEDROCK=true)
           │       └──► Rule-Based Agromet Fallback (when disabled/unavailable)
           │
           ├──► FarmsFunction (Lambda, Optional Cognito JWT / X-User-Id isolation)
           │       └──► Amazon DynamoDB (KisanShieldFarms, PAY_PER_REQUEST)
           │
           ├──► AlertsFunction (Lambda)
           │       ├──► Amazon DynamoDB (KisanShieldAlerts, PAY_PER_REQUEST)
           │       └──► Amazon SNS (Optional email subscription, ENABLE_SNS=false default)
           │
           └──► ScheduledWeatherCheckFunction (EventBridge Scheduler, DISABLED default)
                   └──► Amazon CloudWatch Logs (14-day retention)
```

## Security & Cost Controls

1. **Zero Frontend Credentials**: All AWS SDK calls (`Bedrock`, `DynamoDB`, `SNS`) run strictly inside backend Lambda functions.
2. **Least-Privilege IAM**:
   - `FarmsFunction` only has CRUD permissions on `FarmsTable`.
   - `AlertsFunction` only has CRUD permissions on `AlertsTable` and `sns:Subscribe` on `WeatherAlertsTopic` (only if `EnableSNS=true`).
   - `AssistantFunction` only receives `bedrock:InvokeModel` when `EnableBedrock=true`.
3. **Paid Services Disabled by Default**: `EnableBedrock`, `EnableSNS`, `EnableScheduledChecks`, and `EnableCognito` default to `'false'` in `infrastructure/template.yaml`.
4. **User-Level Data Isolation**: DynamoDB partition key is `userId` (`cognito#<sub>` when Cognito is active, or validated `guest#<id>` session key).
