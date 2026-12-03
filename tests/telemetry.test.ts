import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  evaluateAlerts,
  getTelemetrySnapshot,
  predictAnomaly,
  recordTelemetryEvent,
  resetTelemetryStore,
  validateTelemetryInput,
} from "../src/lib/telemetry.ts";

describe("telemetry validation, alerts, and ML anomaly predictor", () => {
  afterEach(() => {
    resetTelemetryStore();
  });

  it("rejects out-of-range CPU and missing service name", () => {
    const missing = validateTelemetryInput({ cpuPercent: 50, memoryPercent: 50, latencyMs: 100 });
    assert.equal(missing.ok, false);

    const badCpu = validateTelemetryInput({
      service: "order-api",
      cpuPercent: 140,
      memoryPercent: 50,
      latencyMs: 100,
    });
    assert.equal(badCpu.ok, false);
  });

  it("evaluates CloudWatch-style CPU, 5xx, and latency alarms", () => {
    const alerts = evaluateAlerts([
      {
        id: "t1",
        service: "order-api",
        region: "ap-south-1",
        cpuPercent: 91,
        memoryPercent: 60,
        latencyMs: 450,
        errorRatePercent: 3.5,
        requestsPerSec: 600,
        timestamp: "2026-12-03T00:00:00Z",
      },
    ]);
    assert.equal(alerts.length, 3);
    assert.ok(alerts.some((a) => a.alarmName === "CloudOps-HighCPUUtilization" && a.severity === "CRITICAL"));
    assert.ok(alerts.some((a) => a.alarmName === "CloudOps-High5xxErrorRate" && a.severity === "CRITICAL"));
    assert.ok(alerts.some((a) => a.alarmName === "CloudOps-HighP95Latency" && a.severity === "WARNING"));
  });

  it("scores normal baseline vs incident anomaly accurately", () => {
    const normal = predictAnomaly({
      cpuPercent: 40,
      memoryPercent: 50,
      latencyMs: 100,
      errorRatePercent: 0.2,
      requestsPerSec: 300,
    });
    assert.equal(normal.status, "NORMAL");
    assert.ok(normal.anomalyScore < 0.35);

    const incident = predictAnomaly({
      cpuPercent: 92,
      memoryPercent: 88,
      latencyMs: 750,
      errorRatePercent: 5.5,
      requestsPerSec: 1300,
    });
    assert.equal(incident.status, "ANOMALY");
    assert.ok(incident.anomalyScore >= 0.65);
  });

  it("records new telemetry samples and updates snapshot metrics", () => {
    recordTelemetryEvent({
      service: "payment-edge",
      region: "ap-south-1",
      cpuPercent: 85,
      memoryPercent: 70,
      latencyMs: 250,
      errorRatePercent: 0.5,
      requestsPerSec: 500,
    });
    const snap = getTelemetrySnapshot();
    assert.equal(snap.summary.serviceCount, 6);
    assert.ok(snap.alerts.some((a) => a.service === "payment-edge"));
  });
});
