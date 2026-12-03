export type AlertSeverity = "OK" | "WARNING" | "CRITICAL";

export interface TelemetrySample {
  id: string;
  service: string;
  region: string;
  cpuPercent: number;
  memoryPercent: number;
  latencyMs: number;
  errorRatePercent: number;
  requestsPerSec: number;
  timestamp: string;
}

export interface AlertItem {
  id: string;
  alarmName: string;
  service: string;
  severity: AlertSeverity;
  metric: string;
  value: number;
  threshold: number;
  message: string;
  timestamp: string;
}

export interface AnomalyPrediction {
  anomalyScore: number;
  status: "NORMAL" | "ELEVATED" | "ANOMALY";
  confidence: number;
  recommendedAction: string;
  topContributors: Array<{ feature: string; contribution: number }>;
}

const BASELINE = {
  cpuPercent: 42,
  memoryPercent: 54,
  latencyMs: 115,
  errorRatePercent: 0.35,
  requestsPerSec: 320,
};

// shortcut: in-memory ring buffer resets on serverless cold starts; replace with AWS DynamoDB/RDS in production
const MAX_SAMPLES = 40;

const seededSamples: TelemetrySample[] = [
  {
    id: "evt-1001",
    service: "eks-ingress",
    region: "ap-south-1",
    cpuPercent: 38,
    memoryPercent: 51,
    latencyMs: 64,
    errorRatePercent: 0.12,
    requestsPerSec: 640,
    timestamp: "2026-12-03T13:15:00.000Z",
  },
  {
    id: "evt-1002",
    service: "order-api",
    region: "ap-south-1",
    cpuPercent: 52,
    memoryPercent: 61,
    latencyMs: 128,
    errorRatePercent: 0.4,
    requestsPerSec: 410,
    timestamp: "2026-12-03T13:18:00.000Z",
  },
  {
    id: "evt-1003",
    service: "lambda-ingest",
    region: "ap-south-1",
    cpuPercent: 29,
    memoryPercent: 44,
    latencyMs: 89,
    errorRatePercent: 0.18,
    requestsPerSec: 890,
    timestamp: "2026-12-03T13:21:00.000Z",
  },
  {
    id: "evt-1004",
    service: "stream-ml-worker",
    region: "ap-south-1",
    cpuPercent: 68,
    memoryPercent: 72,
    latencyMs: 215,
    errorRatePercent: 0.65,
    requestsPerSec: 275,
    timestamp: "2026-12-03T13:24:00.000Z",
  },
  {
    id: "evt-1005",
    service: "rds-postgres",
    region: "ap-south-1",
    cpuPercent: 47,
    memoryPercent: 69,
    latencyMs: 42,
    errorRatePercent: 0.05,
    requestsPerSec: 520,
    timestamp: "2026-12-03T13:27:00.000Z",
  },
];

let sampleStore: TelemetrySample[] = [...seededSamples];

function toFiniteNumber(value: unknown, fallback?: number): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback ?? null;
}

export function validateTelemetryInput(
  raw: unknown
): { ok: true; data: Omit<TelemetrySample, "id" | "timestamp"> } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const input = raw as Record<string, unknown>;
  const service = typeof input.service === "string" ? input.service.trim() : "";
  const region = typeof input.region === "string" && input.region.trim() ? input.region.trim() : "ap-south-1";

  if (!service || service.length > 64) {
    return { ok: false, error: "Field 'service' is required (1-64 chars)." };
  }

  const cpuPercent = toFiniteNumber(input.cpuPercent);
  const memoryPercent = toFiniteNumber(input.memoryPercent);
  const latencyMs = toFiniteNumber(input.latencyMs);
  const errorRatePercent = toFiniteNumber(input.errorRatePercent, 0);
  const requestsPerSec = toFiniteNumber(input.requestsPerSec, 100);

  if (cpuPercent === null || cpuPercent < 0 || cpuPercent > 100) {
    return { ok: false, error: "Field 'cpuPercent' must be between 0 and 100." };
  }
  if (memoryPercent === null || memoryPercent < 0 || memoryPercent > 100) {
    return { ok: false, error: "Field 'memoryPercent' must be between 0 and 100." };
  }
  if (latencyMs === null || latencyMs < 0 || latencyMs > 60000) {
    return { ok: false, error: "Field 'latencyMs' must be between 0 and 60000." };
  }
  if (errorRatePercent === null || errorRatePercent < 0 || errorRatePercent > 100) {
    return { ok: false, error: "Field 'errorRatePercent' must be between 0 and 100." };
  }
  if (requestsPerSec === null || requestsPerSec < 0 || requestsPerSec > 1000000) {
    return { ok: false, error: "Field 'requestsPerSec' must be non-negative." };
  }

  return {
    ok: true,
    data: { service, region, cpuPercent, memoryPercent, latencyMs, errorRatePercent, requestsPerSec },
  };
}

export function evaluateAlerts(samples: TelemetrySample[]): AlertItem[] {
  const latestByService = new Map<string, TelemetrySample>();
  for (const s of samples) {
    latestByService.set(s.service, s);
  }

  const alerts: AlertItem[] = [];
  for (const s of latestByService.values()) {
    if (s.cpuPercent > 80) {
      alerts.push({
        id: `alm-cpu-${s.service}`,
        alarmName: "CloudOps-HighCPUUtilization",
        service: s.service,
        severity: "CRITICAL",
        metric: "cpuPercent",
        value: s.cpuPercent,
        threshold: 80,
        message: `${s.service} CPU at ${s.cpuPercent.toFixed(1)}% (> 80% threshold). Triggering EKS HPA / Auto Scaling.`,
        timestamp: s.timestamp,
      });
    }
    if (s.errorRatePercent > 2) {
      alerts.push({
        id: `alm-err-${s.service}`,
        alarmName: "CloudOps-High5xxErrorRate",
        service: s.service,
        severity: "CRITICAL",
        metric: "errorRatePercent",
        value: s.errorRatePercent,
        threshold: 2,
        message: `${s.service} 5xx error rate at ${s.errorRatePercent.toFixed(2)}% (> 2% SLA). SNS alert dispatched.`,
        timestamp: s.timestamp,
      });
    }
    if (s.latencyMs > 400) {
      alerts.push({
        id: `alm-lat-${s.service}`,
        alarmName: "CloudOps-HighP95Latency",
        service: s.service,
        severity: "WARNING",
        metric: "latencyMs",
        value: s.latencyMs,
        threshold: 400,
        message: `${s.service} latency ${s.latencyMs.toFixed(0)} ms (> 400 ms budget).`,
        timestamp: s.timestamp,
      });
    }
    if (s.memoryPercent > 85) {
      alerts.push({
        id: `alm-mem-${s.service}`,
        alarmName: "CloudOps-HighMemoryPressure",
        service: s.service,
        severity: "WARNING",
        metric: "memoryPercent",
        value: s.memoryPercent,
        threshold: 85,
        message: `${s.service} memory usage at ${s.memoryPercent.toFixed(1)}% (> 85% limit).`,
        timestamp: s.timestamp,
      });
    }
  }
  return alerts;
}

export function predictAnomaly(metrics: {
  cpuPercent: number;
  memoryPercent: number;
  latencyMs: number;
  errorRatePercent: number;
  requestsPerSec: number;
}): AnomalyPrediction {
  const cpuRatio = Math.max(0, (metrics.cpuPercent - BASELINE.cpuPercent) / 45);
  const memRatio = Math.max(0, (metrics.memoryPercent - BASELINE.memoryPercent) / 40);
  const latRatio = Math.max(0, (metrics.latencyMs - BASELINE.latencyMs) / 350);
  const errRatio = Math.max(0, (metrics.errorRatePercent - BASELINE.errorRatePercent) / 3.5);
  const trafficBurst = Math.max(0, (metrics.requestsPerSec - BASELINE.requestsPerSec) / 1200);

  const weights = {
    errorRatePercent: errRatio * 0.35,
    latencyMs: latRatio * 0.25,
    cpuPercent: cpuRatio * 0.2,
    memoryPercent: memRatio * 0.12,
    requestsPerSec: trafficBurst * 0.08,
  };

  const rawScore = Object.values(weights).reduce((sum, v) => sum + v, 0);
  const anomalyScore = Number((1 - Math.exp(-rawScore * 1.4)).toFixed(3));

  const status: AnomalyPrediction["status"] =
    anomalyScore >= 0.65 ? "ANOMALY" : anomalyScore >= 0.35 ? "ELEVATED" : "NORMAL";

  const topContributors = Object.entries(weights)
    .map(([feature, val]) => ({
      feature,
      contribution: rawScore > 0 ? Number(((val / rawScore) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3);

  let recommendedAction = "Steady state — no scaling or remediation required.";
  if (status === "ANOMALY") {
    if (metrics.errorRatePercent > 2) {
      recommendedAction = "Trigger canary rollback via GitHub Actions & inspect Lambda/API Gateway 5xx logs in CloudWatch.";
    } else if (metrics.cpuPercent > 80 || metrics.requestsPerSec > 900) {
      recommendedAction = "Scale EKS worker pods via HPA and enable Kinesis shard autoscaling.";
    } else {
      recommendedAction = "Inspect RDS connection pool saturation & slow query logs; increase worker memory limits.";
    }
  } else if (status === "ELEVATED") {
    recommendedAction = "Monitor p95 latency trend for 5 minutes; pre-warm ECS/EKS task capacity.";
  }

  return {
    anomalyScore,
    status,
    confidence: Number((0.82 + Math.min(0.16, anomalyScore * 0.16)).toFixed(2)),
    recommendedAction,
    topContributors,
  };
}

export function recordTelemetryEvent(
  input: Omit<TelemetrySample, "id" | "timestamp">
): TelemetrySample {
  const sample: TelemetrySample = {
    ...input,
    id: `evt-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
  };
  sampleStore = [...sampleStore.slice(-(MAX_SAMPLES - 1)), sample];
  return sample;
}

export function getTelemetrySnapshot() {
  const latestMap = new Map<string, TelemetrySample>();
  for (const s of sampleStore) {
    latestMap.set(s.service, s);
  }
  const services = Array.from(latestMap.values());
  const alerts = evaluateAlerts(sampleStore);
  const avgCpu = services.reduce((sum, s) => sum + s.cpuPercent, 0) / Math.max(1, services.length);
  const avgLatency = services.reduce((sum, s) => sum + s.latencyMs, 0) / Math.max(1, services.length);
  const totalRps = services.reduce((sum, s) => sum + s.requestsPerSec, 0);

  return {
    samples: sampleStore,
    services,
    alerts,
    summary: {
      serviceCount: services.length,
      activeAlerts: alerts.length,
      avgCpuPercent: Number(avgCpu.toFixed(1)),
      avgLatencyMs: Number(avgLatency.toFixed(0)),
      totalRps: Math.round(totalRps),
    },
  };
}

export function resetTelemetryStore() {
  sampleStore = [...seededSamples];
}
