"use client";

import { useState } from "react";

type DiagramKey = "system" | "vpc" | "data-ml" | "security";

const DIAGRAMS: Array<{ id: DiagramKey; label: string; summary: string }> = [
  {
    id: "system",
    label: "End-to-End Cloud Architecture",
    summary: "Traffic flow from Users & OutSystems No-Code app through API Gateway, EKS microservices, Lambda, and RDS/S3.",
  },
  {
    id: "vpc",
    label: "AWS VPC & Network Isolation",
    summary: "Multi-AZ VPC (10.0.0.0/16) with public ALB/NAT subnets and private compute/database tiers.",
  },
  {
    id: "data-ml",
    label: "Big Data, Streaming & ML Pipeline",
    summary: "Real-time ingestion via Kinesis -> Lambda/EMR Serverless -> S3 Data Lake & Redshift + SageMaker anomaly serving.",
  },
  {
    id: "security",
    label: "IAM, Encryption & Monitoring Model",
    summary: "Least-privilege IAM permission boundaries, KMS encryption at rest, TLS 1.3 in transit, and CloudWatch/SNS alerts.",
  },
];

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  stroke = "#38bdf8",
  fill = "#0f172a",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  stroke?: string;
  fill?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <text x={x + w / 2} y={y + (sub ? 25 : h / 2 + 4)} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + 44} textAnchor="middle" fill="#94a3b8" fontSize="10.5">
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label?: string }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 6;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth={1.6} markerEnd="url(#arrowhead)" />
      {label && (
        <text x={mx} y={my} textAnchor="middle" fill="#cbd5e1" fontSize="10">
          {label}
        </text>
      )}
    </g>
  );
}

export function ArchitectureDiagram() {
  const [active, setActive] = useState<DiagramKey>("system");
  const meta = DIAGRAMS.find((d) => d.id === active)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DIAGRAMS.map((d) => (
          <button
            key={d.id}
            onClick={() => setActive(d.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              active === d.id
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50"
                : "bg-slate-900/70 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-slate-400">{meta.summary}</p>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <svg viewBox="0 0 880 340" className="min-w-[720px] w-full h-auto">
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
            </marker>
          </defs>

          {active === "system" && (
            <>
              <Box x={20} y={40} w={150} h={62} title="Web / Vercel Portal" sub="Next.js + Serverless" stroke="#38bdf8" />
              <Box x={20} y={145} w={150} h={62} title="OutSystems / Mendix" sub="No-Code Client App" stroke="#a78bfa" />
              <Box x={20} y={248} w={150} h={62} title="GitHub Actions / Jenkins" sub="CI/CD -> ECR & Vercel" stroke="#f59e0b" />

              <Box x={240} y={92} w={165} h={64} title="API Gateway / ALB" sub="TLS 1.3 + Rate Limit" stroke="#22d3ee" />
              <Arrow x1={170} y1={71} x2={240} y2={114} label="HTTPS" />
              <Arrow x1={170} y1={176} x2={240} y2={132} label="REST" />

              <Box x={475} y={35} w={175} h={64} title="AWS Lambda Functions" sub="Event & Telemetry Ingest" stroke="#34d399" />
              <Box x={475} y={128} w={175} h={64} title="EKS Microservices" sub="order-api + stream-ml" stroke="#38bdf8" />
              <Box x={475} y={222} w={175} h={64} title="EC2 IaaS Web Node" sub="Nginx Baseline Host" stroke="#94a3b8" />
              <Arrow x1={405} y1={112} x2={475} y2={67} />
              <Arrow x1={405} y1={128} x2={475} y2={160} />
              <Arrow x1={405} y1={145} x2={475} y2={252} />

              <Box x={710} y={35} w={150} h={62} title="S3 Data Lake" sub="Lifecycle -> Glacier" stroke="#fbbf24" />
              <Box x={710} y={128} w={150} h={62} title="RDS PostgreSQL" sub="Private Multi-AZ + KMS" stroke="#f472b6" />
              <Box x={710} y={222} w={150} h={62} title="CloudWatch + SNS" sub="Dashboards & Alarms" stroke="#fb7185" />
              <Arrow x1={650} y1={67} x2={710} y2={67} />
              <Arrow x1={650} y1={160} x2={710} y2={160} />
              <Arrow x1={650} y1={175} x2={710} y2={250} />
            </>
          )}

          {active === "vpc" && (
            <>
              <rect x={15} y={15} width={850} height={310} rx={12} fill="none" stroke="#334155" strokeDasharray="6 4" />
              <text x={30} y={38} fill="#94a3b8" fontSize="12" fontWeight="600">
                AWS VPC (10.0.0.0/16) — Region ap-south-1
              </text>
              <rect x={35} y={55} width={250} height={250} rx={10} fill="#0c192c" stroke="#0284c7" />
              <text x={50} y={78} fill="#38bdf8" fontSize="11.5" fontWeight="600">
                Public Subnets (10.0.1.0/24, 10.0.2.0/24)
              </text>
              <Box x={60} y={100} w={200} h={58} title="Internet Gateway (IGW)" sub="Route 0.0.0.0/0 -> Public" stroke="#38bdf8" />
              <Box x={60} y={175} w={200} h={58} title="Application Load Balancer" sub="SG: 443/80 Inbound Only" stroke="#22d3ee" />
              <Box x={60} y={244} w={200} h={48} title="NAT Gateway" sub="Outbound patch traffic" stroke="#34d399" />

              <rect x={315} y={55} width={260} height={250} rx={10} fill="#0b1a1e" stroke="#10b981" />
              <text x={330} y={78} fill="#34d399" fontSize="11.5" fontWeight="600">
                Private App Subnets (10.0.11.0/24, 10.0.12.0/24)
              </text>
              <Box x={340} y={105} w={210} h={64} title="EKS Worker Nodes" sub="order-api & stream-ml-worker" stroke="#34d399" />
              <Box x={340} y={195} w={210} h={64} title="EC2 App & Lambda ENI" sub="SG: ALB & VPC CIDR Only" stroke="#34d399" />

              <rect x={605} y={55} width={240} height={250} rx={10} fill="#1b1124" stroke="#ec4899" />
              <text x={620} y={78} fill="#f472b6" fontSize="11.5" fontWeight="600">
                Isolated Data Subnets (10.0.21.0/24)
              </text>
              <Box x={630} y={105} w={190} h={64} title="RDS PostgreSQL" sub="Port 5432 from App SG only" stroke="#f472b6" />
              <Box x={630} y={195} w={190} h={64} title="S3 & DynamoDB Gateway" sub="VPC Endpoint (PrivateLink)" stroke="#fbbf24" />

              <Arrow x1={260} y1={204} x2={340} y2={137} label="Port 8080" />
              <Arrow x1={550} y1={137} x2={630} y2={137} label="TLS 5432" />
              <Arrow x1={550} y1={227} x2={630} y2={227} label="Private Endpoint" />
            </>
          )}

          {active === "data-ml" && (
            <>
              <Box x={25} y={120} w={145} h={68} title="Event Producers" sub="order-api + API GW" stroke="#38bdf8" />
              <Box x={215} y={120} w={155} h={68} title="Kinesis Data Stream" sub="Real-time Telemetry Shard" stroke="#a78bfa" />
              <Arrow x1={170} y1={154} x2={215} y2={154} label="Stream" />

              <Box x={420} y={40} w={175} h={66} title="EMR Serverless / Spark" sub="Batch ETL & Aggregations" stroke="#fbbf24" />
              <Box x={420} y={132} w={175} h={66} title="Lambda + S3 Data Lake" sub="Parquet + Glacier Tiering" stroke="#34d399" />
              <Box x={420} y={225} w={175} h={66} title="SageMaker / ML Worker" sub="Anomaly Inference API" stroke="#f472b6" />
              <Arrow x1={370} y1={140} x2={420} y2={73} />
              <Arrow x1={370} y1={154} x2={420} y2={165} />
              <Arrow x1={370} y1={170} x2={420} y2={258} />

              <Box x={665} y={75} w={185} h={68} title="Amazon Redshift" sub="Cloud Data Warehouse" stroke="#fbbf24" />
              <Box x={665} y={195} w={185} h={68} title="CloudOps Live UI" sub="Alerts & Risk Scoring" stroke="#38bdf8" />
              <Arrow x1={595} y1={73} x2={665} y2={108} />
              <Arrow x1={595} y1={165} x2={665} y2={115} />
              <Arrow x1={595} y1={258} x2={665} y2={229} />
            </>
          )}

          {active === "security" && (
            <>
              <Box x={30} y={45} w={190} h={68} title="IAM Identity & RBAC" sub="MFA + Least Privilege Roles" stroke="#fb7185" />
              <Box x={30} y={140} w={190} h={68} title="Permission Boundaries" sub="Max privilege guardrails" stroke="#f59e0b" />
              <Box x={30} y={235} w={190} h={68} title="AWS KMS CMK" sub="AES-256 S3 / RDS / EBS" stroke="#34d399" />

              <Box x={315} y={90} w={230} h={75} title="Zero-Trust Runtime" sub="TLS 1.3 Transit + Private DB SG" stroke="#38bdf8" />
              <Box x={315} y={195} w={230} h={75} title="CI/CD Security Gates" sub="Unit Tests + Docker + TF Validate" stroke="#a78bfa" />
              <Arrow x1={220} y1={79} x2={315} y2={115} />
              <Arrow x1={220} y1={174} x2={315} y2={140} />
              <Arrow x1={220} y1={269} x2={315} y2={232} />

              <Box x={630} y={55} w={215} h={68} title="CloudWatch Dashboards" sub="CPU, Latency, 5xx, Shards" stroke="#22d3ee" />
              <Box x={630} y={150} w={215} h={68} title="Billing & SLA Alarms" sub="SNS Email / Webhook Alerts" stroke="#fb7185" />
              <Box x={630} y={240} w={215} h={64} title="CloudTrail & VPC Flow" sub="Immutable Audit Logs in S3" stroke="#94a3b8" />
              <Arrow x1={545} y1={125} x2={630} y2={89} />
              <Arrow x1={545} y1={140} x2={630} y2={184} />
              <Arrow x1={545} y1={232} x2={630} y2={272} />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
