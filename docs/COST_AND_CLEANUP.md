# Estimated AWS Costs & Resource Cleanup

Actual AWS charges depend on request volume, region (`ap-south-1`), and account free-tier eligibility. Paid/optional integrations (`EnableBedrock`, `EnableSNS`, `EnableScheduledChecks`, `EnableCognito`) default to `false` in `infrastructure/template.yaml`.

## 1. Estimated Monthly Cost (Low-Traffic Demo Usage)

| Service | Configuration | Estimated Cost (~1,000–5,000 req/mo) |
|---|---|---|
| **AWS Amplify Hosting** | Static SPA + PWA assets | $0.00 – $0.15 / GB served |
| **Amazon API Gateway (REST)** | Throttled (10 req/s), REST API | ~$0.02 |
| **AWS Lambda (Node 22 arm64)** | 256 MB memory | $0.00 – $0.05 (Free Tier eligible) |
| **Amazon DynamoDB** | `PAY_PER_REQUEST` | $0.00 – $0.25 |
| **Amazon CloudWatch Logs** | 14-day retention | $0.00 – $0.50 |
| **Amazon Bedrock** | Disabled by default (`ENABLE_BEDROCK=false`) | $0.00 when disabled; pay-per-token if enabled |
| **Amazon SNS + EventBridge** | Disabled by default (`ENABLE_SNS=false`) | $0.00 when disabled |

Estimated cost in default mode: under **$1.00 / month** for low-traffic demos.

## 2. AWS SAM Deployment

```bash
cd backend
npm ci --omit=dev
cd ..

sam build --template-file infrastructure/template.yaml
sam deploy --stack-name kisanshield-dev --region ap-south-1 --resolve-s3 --capabilities CAPABILITY_IAM --confirm-changeset
```

Copy the `ApiInvokeUrl` output into `VITE_API_BASE_URL` for your frontend build (`frontend/.env` or AWS Amplify environment variables).

## 3. Resource Cleanup

Remove all CloudFormation/SAM resources:

```bash
sam delete --stack-name kisanshield-dev --region ap-south-1
```

If hosting the frontend on AWS Amplify, delete the app from the Amplify Console (**App settings -> Delete app**) and verify no unused CloudWatch Log Groups or DynamoDB tables remain.
