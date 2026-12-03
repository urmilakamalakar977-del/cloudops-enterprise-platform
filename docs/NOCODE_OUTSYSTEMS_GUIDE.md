# Module 8: No-Code Cloud App Integration (OutSystems / Mendix)

Because OutSystems and Mendix are SaaS low-code platforms hosted in their respective portals, this repository provides live, CORS-friendly REST APIs and a complete integration contract so your no-code UI connects directly to the deployed CloudOps backend.

## 1. Live REST Endpoints (Replace `<DEPLOYED_URL>` with your Vercel URL)
1. **Health Check**: `GET https://<DEPLOYED_URL>/api/health`
2. **Fetch Live Services & Alarms**: `GET https://<DEPLOYED_URL>/api/telemetry`
3. **Submit Incident / Telemetry Event**: `POST https://<DEPLOYED_URL>/api/telemetry`
   ```json
   {
     "service": "order-api",
     "region": "ap-south-1",
     "cpuPercent": 88,
     "memoryPercent": 74,
     "latencyMs": 420,
     "errorRatePercent": 2.4,
     "requestsPerSec": 950
   }
   ```
4. **Run ML Anomaly Prediction**: `POST https://<DEPLOYED_URL>/api/ml-predict`
   ```json
   {
     "cpuPercent": 88,
     "memoryPercent": 74,
     "latencyMs": 420,
     "errorRatePercent": 2.4,
     "requestsPerSec": 950
   }
   ```

## 2. Connecting in OutSystems (Service Studio)
1. Open **Logic -> Integrations -> REST -> Consume REST API -> Add All Methods**.
2. Paste `https://<DEPLOYED_URL>/api/telemetry` (`GET` and `POST`) and `https://<DEPLOYED_URL>/api/ml-predict` (`POST`), then click **Test** to auto-generate OutSystems Structures.
3. Drag the generated Structures onto a Reactive Web Screen to render live service KPIs, CloudWatch alarm cards, and an interactive incident submission form.
4. Click **1-Click Publish** in Service Studio to expose the public OutSystems app URL and trigger CI/CD webhooks if desired.

## 3. Connecting in Mendix Studio Pro
1. Create a **JSON Structure** from the `/api/telemetry` response payload and generate an **Import Mapping**.
2. Add a **Call REST Service** activity inside a Microflow targeting `https://<DEPLOYED_URL>/api/ml-predict`.
3. Bind the returned `status`, `anomalyScore`, and `recommendedAction` attributes to a Data View page and deploy to the Mendix Free Cloud sandbox.
