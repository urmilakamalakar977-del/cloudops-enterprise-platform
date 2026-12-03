"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Layers,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { RepoAsset } from "@/lib/assets";
import type { AlertItem, AnomalyPrediction, TelemetrySample } from "@/lib/telemetry";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

interface Snapshot {
  samples: TelemetrySample[];
  services: TelemetrySample[];
  alerts: AlertItem[];
  summary: {
    serviceCount: number;
    activeAlerts: number;
    avgCpuPercent: number;
    avgLatencyMs: number;
    totalRps: number;
  };
}

type TabId = "telemetry" | "ml" | "architecture" | "assets" | "modules";

const CAPSTONE_MODULES = [
  {
    num: "01",
    title: "Cloud Infrastructure & Virtualization",
    aws: "EC2, Security Groups, Docker",
    deliverable: "infra/terraform/compute_eks.tf & Dockerfiles",
    status: "Code + Container Ready",
  },
  {
    num: "02",
    title: "Networking, Storage & Data Layer",
    aws: "VPC, Subnets, NAT/IGW, S3 Lifecycle, RDS, DynamoDB",
    deliverable: "infra/terraform/vpc.tf & storage_db.tf",
    status: "IaC Ready",
  },
  {
    num: "03",
    title: "Serverless & Microservices Design",
    aws: "Lambda, API Gateway, EKS, ALB Ingress + Vercel APIs",
    deliverable: "src/app/api/*, services/*, k8s/*",
    status: "Live on Vercel + K8s Ready",
  },
  {
    num: "04",
    title: "Security, IAM, Encryption & Monitoring",
    aws: "IAM Boundaries, KMS CMK, CloudWatch Dashboards & SNS",
    deliverable: "infra/terraform/security_monitoring.tf + Live Dashboard",
    status: "Live Monitor + IaC Ready",
  },
  {
    num: "05",
    title: "Automation & Infrastructure as Code",
    aws: "Modular Terraform + Docker Compose",
    deliverable: "infra/terraform/*.tf & services/docker-compose.yml",
    status: "Modular IaC Ready",
  },
  {
    num: "06",
    title: "CI/CD Pipeline Engineering",
    aws: "GitHub Actions, Jenkins, ECR, EKS, Vercel",
    deliverable: ".github/workflows/ci-cd.yml & Jenkinsfile",
    status: "Automated Pipeline Ready",
  },
  {
    num: "07",
    title: "Big Data, AI & Stream Processing",
    aws: "Kinesis, EMR Serverless, Redshift, SageMaker",
    deliverable: "infra/terraform/bigdata_ml.tf + /api/ml-predict",
    status: "Live ML API + IaC Ready",
  },
  {
    num: "08",
    title: "No-Code App & Final Integration",
    aws: "OutSystems / Mendix -> REST APIs -> AWS/Vercel",
    deliverable: "docs/NOCODE_OUTSYSTEMS_GUIDE.md + Showcase Portal",
    status: "API & Blueprint Ready",
  },
];

export function CloudOpsDashboard({
  initialSnapshot,
  assets,
}: {
  initialSnapshot: Snapshot;
  assets: RepoAsset[];
}) {
  const [tab, setTab] = useState<TabId>("telemetry");
  const [snapshot, setSnapshot] = useState<Snapshot>(initialSnapshot);
  const [refreshing, setRefreshing] = useState(false);

  // Telemetry form state
  const [service, setService] = useState("order-api");
  const [cpuPercent, setCpuPercent] = useState("58");
  const [memoryPercent, setMemoryPercent] = useState("64");
  const [latencyMs, setLatencyMs] = useState("145");
  const [errorRatePercent, setErrorRatePercent] = useState("0.4");
  const [requestsPerSec, setRequestsPerSec] = useState("480");
  const [ingestResult, setIngestResult] = useState<string | null>(null);
  const [ingestLoading, setIngestLoading] = useState(false);

  // ML predictor state
  const [mlCpu, setMlCpu] = useState("86");
  const [mlMem, setMlMem] = useState("79");
  const [mlLat, setMlLat] = useState("460");
  const [mlErr, setMlErr] = useState("3.2");
  const [mlRps, setMlRps] = useState("1150");
  const [mlOutput, setMlOutput] = useState<AnomalyPrediction | null>(null);
  const [mlLoading, setMlLoading] = useState(false);

  // Asset viewer state
  const categories = Array.from(new Set(assets.map((a) => a.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] ?? "Terraform IaC");
  const filteredAssets = assets.filter((a) => a.category === selectedCategory);
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id ?? "");
  const activeAsset =
    filteredAssets.find((a) => a.id === selectedAssetId) ?? filteredAssets[0] ?? assets[0];

  async function refreshTelemetry() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/telemetry");
      if (res.ok) {
        setSnapshot(await res.json());
      }
    } finally {
      setRefreshing(false);
    }
  }

  function applyPreset(preset: "normal" | "spike" | "outage") {
    if (preset === "normal") {
      setCpuPercent("44");
      setMemoryPercent("56");
      setLatencyMs("110");
      setErrorRatePercent("0.2");
      setRequestsPerSec("420");
    } else if (preset === "spike") {
      setCpuPercent("89");
      setMemoryPercent("78");
      setLatencyMs("430");
      setErrorRatePercent("1.1");
      setRequestsPerSec("1250");
    } else {
      setCpuPercent("93");
      setMemoryPercent("91");
      setLatencyMs("820");
      setErrorRatePercent("5.8");
      setRequestsPerSec("980");
    }
  }

  async function submitTelemetry(e: React.FormEvent) {
    e.preventDefault();
    setIngestLoading(true);
    setIngestResult(null);
    try {
      const res = await fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          region: "ap-south-1",
          cpuPercent: Number(cpuPercent),
          memoryPercent: Number(memoryPercent),
          latencyMs: Number(latencyMs),
          errorRatePercent: Number(errorRatePercent),
          requestsPerSec: Number(requestsPerSec),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setIngestResult(`Error: ${json.error ?? "Failed"}`);
      } else {
        setSnapshot(json.snapshot);
        setIngestResult(
          `Ingested ${json.sample.service} -> ML Status: ${json.prediction.status} (Score ${json.prediction.anomalyScore})`
        );
      }
    } catch {
      setIngestResult("Network error while calling /api/telemetry");
    } finally {
      setIngestLoading(false);
    }
  }

  async function runMlPredict(e: React.FormEvent) {
    e.preventDefault();
    setMlLoading(true);
    try {
      const res = await fetch("/api/ml-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cpuPercent: Number(mlCpu),
          memoryPercent: Number(mlMem),
          latencyMs: Number(mlLat),
          errorRatePercent: Number(mlErr),
          requestsPerSec: Number(mlRps),
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMlOutput(json.prediction);
      }
    } finally {
      setMlLoading(false);
    }
  }

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "telemetry", label: "Live Telemetry & Alerts", icon: <Activity className="h-4 w-4" /> },
    { id: "ml", label: "ML Anomaly Predictor", icon: <Sparkles className="h-4 w-4" /> },
    { id: "architecture", label: "Architecture & VPC", icon: <Layers className="h-4 w-4" /> },
    { id: "assets", label: "IaC, K8s & CI/CD Code", icon: <FileCode2 className="h-4 w-4" /> },
    { id: "modules", label: "8 Modules & No-Code", icon: <Boxes className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <header className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              AWS CloudOps Enterprise Ecosystem • ap-south-1
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              CloudOps Enterprise Platform
            </h1>
            <p className="max-w-3xl text-sm text-slate-400">
              Production-style cloud infrastructure blueprint, serverless telemetry & ML anomaly APIs,
              containerized microservices, Kubernetes manifests, AWS Terraform IaC, and CI/CD pipelines.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              API Health Live
            </a>
            <button
              onClick={refreshTelemetry}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <KpiCard icon={<Server className="h-4 w-4 text-sky-400" />} label="Services Monitored" value={String(snapshot.summary.serviceCount)} />
          <KpiCard
            icon={<AlertTriangle className={`h-4 w-4 ${snapshot.summary.activeAlerts > 0 ? "text-rose-400" : "text-emerald-400"}`} />}
            label="Active Alarms"
            value={String(snapshot.summary.activeAlerts)}
          />
          <KpiCard icon={<Cpu className="h-4 w-4 text-amber-400" />} label="Avg Cluster CPU" value={`${snapshot.summary.avgCpuPercent}%`} />
          <KpiCard icon={<Activity className="h-4 w-4 text-cyan-400" />} label="Avg Latency" value={`${snapshot.summary.avgLatencyMs} ms`} />
          <KpiCard icon={<Database className="h-4 w-4 text-violet-400" />} label="Throughput" value={`${snapshot.summary.totalRps} req/s`} />
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? "bg-sky-500 text-slate-950 shadow-sm shadow-sky-500/30"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>

      {/* Tab 1: Telemetry & Alerts */}
      {tab === "telemetry" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Service Grid */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <h2 className="text-base font-semibold text-white">Live Service Telemetry</h2>
              <p className="mt-1 text-xs text-slate-400">
                Real-time telemetry served by <code className="text-sky-300">/api/telemetry</code> across EKS, Lambda, and RDS tiers.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="py-2 pr-4">Service</th>
                      <th className="py-2 pr-4">CPU</th>
                      <th className="py-2 pr-4">Memory</th>
                      <th className="py-2 pr-4">Latency</th>
                      <th className="py-2 pr-4">5xx %</th>
                      <th className="py-2">RPS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {snapshot.services.map((s) => (
                      <tr key={s.service} className="hover:bg-slate-800/30">
                        <td className="py-2.5 pr-4 font-medium text-slate-100">{s.service}</td>
                        <td className={`py-2.5 pr-4 ${s.cpuPercent > 80 ? "text-rose-400 font-semibold" : "text-slate-300"}`}>
                          {s.cpuPercent}%
                        </td>
                        <td className="py-2.5 pr-4 text-slate-300">{s.memoryPercent}%</td>
                        <td className={`py-2.5 pr-4 ${s.latencyMs > 400 ? "text-amber-400 font-semibold" : "text-slate-300"}`}>
                          {s.latencyMs} ms
                        </td>
                        <td className={`py-2.5 pr-4 ${s.errorRatePercent > 2 ? "text-rose-400 font-semibold" : "text-slate-300"}`}>
                          {s.errorRatePercent}%
                        </td>
                        <td className="py-2.5 text-slate-300">{s.requestsPerSec}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CloudWatch Alarms */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <h2 className="text-base font-semibold text-white">CloudWatch-Style Metric Alarms</h2>
              {snapshot.alerts.length === 0 ? (
                <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  All alarms are in OK state. CPU &le; 80%, 5xx Error Rate &le; 2%, Latency &le; 400 ms.
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {snapshot.alerts.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-lg border p-3.5 text-sm ${
                        a.severity === "CRITICAL"
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-200"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
                        <span>{a.alarmName}</span>
                        <span>{a.severity}</span>
                      </div>
                      <p className="mt-1">{a.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Simulate Telemetry Event */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-base font-semibold text-white">Simulate Stream Event</h2>
            <p className="mt-1 text-xs text-slate-400">
              Dispatches a live <code className="text-sky-300">POST /api/telemetry</code> event to test alarms & ML anomaly scoring.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => applyPreset("normal")} className="rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700">
                Normal Load
              </button>
              <button type="button" onClick={() => applyPreset("spike")} className="rounded bg-amber-500/20 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/30">
                Traffic Spike
              </button>
              <button type="button" onClick={() => applyPreset("outage")} className="rounded bg-rose-500/20 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/30">
                5xx Incident
              </button>
            </div>

            <form onSubmit={submitTelemetry} className="mt-4 space-y-3 text-xs">
              <label className="block">
                <span className="text-slate-400">Target Service</span>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="order-api">order-api (EKS)</option>
                  <option value="stream-ml-worker">stream-ml-worker (EKS)</option>
                  <option value="lambda-ingest">lambda-ingest (Serverless)</option>
                  <option value="eks-ingress">eks-ingress (ALB)</option>
                  <option value="rds-postgres">rds-postgres (DB)</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <NumField label="CPU (%)" value={cpuPercent} onChange={setCpuPercent} />
                <NumField label="Memory (%)" value={memoryPercent} onChange={setMemoryPercent} />
                <NumField label="Latency (ms)" value={latencyMs} onChange={setLatencyMs} />
                <NumField label="5xx Error (%)" value={errorRatePercent} onChange={setErrorRatePercent} step="0.1" />
              </div>
              <NumField label="Throughput (req/s)" value={requestsPerSec} onChange={setRequestsPerSec} />

              <button
                type="submit"
                disabled={ingestLoading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {ingestLoading ? "Ingesting..." : "Send Telemetry Event"}
              </button>

              {ingestResult && (
                <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
                  {ingestResult}
                </div>
              )}
            </form>
          </section>
        </div>
      )}

      {/* Tab 2: ML Anomaly Predictor */}
      {tab === "ml" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Serverless ML Anomaly Inference</h2>
            <p className="mt-1 text-xs text-slate-400">
              Tests <code className="text-sky-300">POST /api/ml-predict</code> (matches the Python worker in{" "}
              <code>services/stream-ml-worker/app.py</code> & SageMaker inference contract).
            </p>

            <form onSubmit={runMlPredict} className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <NumField label="CPU (%)" value={mlCpu} onChange={setMlCpu} />
                <NumField label="Memory (%)" value={mlMem} onChange={setMlMem} />
                <NumField label="Latency (ms)" value={mlLat} onChange={setMlLat} />
                <NumField label="5xx Error (%)" value={mlErr} onChange={setMlErr} step="0.1" />
              </div>
              <NumField label="Requests / sec" value={mlRps} onChange={setMlRps} />
              <button
                type="submit"
                disabled={mlLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {mlLoading ? "Scoring..." : "Run Anomaly Inference"}
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Prediction Result</h2>
            {!mlOutput ? (
              <p className="mt-3 text-sm text-slate-400">
                Click <strong>Run Anomaly Inference</strong> to score infrastructure metrics against production baselines.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <div>
                    <div className="text-xs text-slate-400">Predicted State</div>
                    <div
                      className={`text-xl font-bold ${
                        mlOutput.status === "ANOMALY"
                          ? "text-rose-400"
                          : mlOutput.status === "ELEVATED"
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {mlOutput.status}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Risk Score / Confidence</div>
                    <div className="text-lg font-semibold text-white">
                      {mlOutput.anomalyScore} <span className="text-xs text-slate-400">({Math.round(mlOutput.confidence * 100)}%)</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">Automated SRE Recommendation</div>
                  <p className="mt-1 text-sm text-slate-200">{mlOutput.recommendedAction}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-400">Feature Contributions</div>
                  {mlOutput.topContributors.map((c) => (
                    <div key={c.feature} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{c.feature}</span>
                        <span>{c.contribution}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800">
                        <div className="h-2 rounded-full bg-sky-500" style={{ width: `${Math.min(100, c.contribution)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 3: Architecture & Diagrams */}
      {tab === "architecture" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Interactive Cloud Architecture Diagrams</h2>
            <div className="mt-4">
              <ArchitectureDiagram />
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Module 1: Virtualization (EC2) vs. Containerization (Docker / EKS)</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Dimension</th>
                    <th className="py-2 pr-4">Virtual Machine (AWS EC2)</th>
                    <th className="py-2">Container (Docker / AWS EKS)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white">Isolation Layer</td>
                    <td className="py-2.5 pr-4">Hardware hypervisor + full Guest OS per instance</td>
                    <td className="py-2.5">Linux kernel namespaces &amp; cgroups sharing host OS</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white">Boot Time</td>
                    <td className="py-2.5 pr-4">30–90 seconds</td>
                    <td className="py-2.5">&lt; 1–3 seconds (enables rapid HPA scale-out)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white">Footprint</td>
                    <td className="py-2.5 pr-4">GBs per VM image (AMI)</td>
                    <td className="py-2.5">50–250 MB layered OCI image (node:22-alpine, python:3.13-slim)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white">Role in CloudOps</td>
                    <td className="py-2.5 pr-4">Baseline IaaS Nginx host &amp; EKS worker nodes</td>
                    <td className="py-2.5">Microservices (<code>order-api</code>, <code>stream-ml-worker</code>)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Repo Code Explorer */}
      {tab === "assets" && (
        <div className="grid gap-6 lg:grid-cols-4">
          <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="text-xs font-semibold uppercase text-slate-400">Deliverable Category</div>
            <div className="flex flex-col gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    const first = assets.find((a) => a.category === cat);
                    if (first) setSelectedAssetId(first.id);
                  }}
                  className={`rounded-lg px-3 py-2 text-left text-xs font-medium ${
                    selectedCategory === cat
                      ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 text-xs font-semibold uppercase text-slate-400">Files</div>
            <div className="flex flex-col gap-1">
              {filteredAssets.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setSelectedAssetId(a.id)}
                  className={`rounded-lg px-3 py-2 text-left text-xs ${
                    activeAsset?.id === a.id
                      ? "bg-slate-800 font-semibold text-white"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
                >
                  <div>{a.title}</div>
                  <div className="truncate text-[11px] text-slate-500">{a.relativePath}</div>
                </button>
              ))}
            </div>
          </aside>

          <section className="lg:col-span-3 rounded-xl border border-slate-800 bg-slate-950 p-5">
            {activeAsset && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">{activeAsset.title}</h2>
                    <p className="text-xs text-slate-400">{activeAsset.relativePath}</p>
                  </div>
                  <span className="rounded bg-slate-800 px-2.5 py-1 text-xs text-sky-300">{activeAsset.language}</span>
                </div>
                <pre className="mt-4 max-h-[560px] overflow-auto text-xs leading-relaxed text-slate-200">
                  <code>{activeAsset.content}</code>
                </pre>
              </>
            )}
          </section>
        </div>
      )}

      {/* Tab 5: Capstone Modules & No-Code API Contract */}
      {tab === "modules" && (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAPSTONE_MODULES.map((m) => (
              <div key={m.num} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-400">MODULE {m.num}</span>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300">{m.status}</span>
                </div>
                <h3 className="text-sm font-semibold text-white">{m.title}</h3>
                <p className="text-xs text-slate-400">{m.aws}</p>
                <p className="text-[11px] font-mono text-slate-500">{m.deliverable}</p>
              </div>
            ))}
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold text-white">
              <GitBranch className="h-4 w-4 text-sky-400" />
              Module 8: OutSystems / Mendix Live REST Integration Endpoints
            </div>
            <p className="text-sm text-slate-400">
              Point your OutSystems or Mendix REST integration directly to this deployed URL to ingest cloud telemetry
              and score anomalies in real time:
            </p>
            <div className="grid gap-3 md:grid-cols-3 text-xs font-mono">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="text-emerald-400">GET /api/health</div>
                <div className="mt-1 text-slate-400">Readiness probe &amp; runtime region</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="text-sky-400">GET / POST /api/telemetry</div>
                <div className="mt-1 text-slate-400">Ingest service metrics &amp; evaluate CloudWatch alarms</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="text-violet-400">POST /api/ml-predict</div>
                <div className="mt-1 text-slate-400">Real-time anomaly score &amp; scaling action</div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1.5 text-xl font-bold text-white">{value}</div>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  step = "1",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="text-slate-400">{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
      />
    </label>
  );
}
