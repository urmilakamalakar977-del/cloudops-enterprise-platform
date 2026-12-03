# CloudOps Enterprise Platform — Full Cloud Architecture Document

## 1. System Design Overview
CloudOps Enterprise Platform implements a multi-tier cloud-native ecosystem on **AWS (`ap-south-1`)** paired with a public **Vercel Next.js Control Plane & Serverless API** showcase.

```mermaid
flowchart LR
  User[Web & Mobile Clients] --> Vercel[Vercel Next.js + Serverless APIs]
  NoCode[OutSystems / Mendix App] --> APIGW[AWS API Gateway HTTP API]
  Vercel --> APIGW
  APIGW --> Lambda[AWS Lambda Telemetry Ingest]
  APIGW --> ALB[Application Load Balancer]
  ALB --> EKS[Amazon EKS: order-api & stream-ml-worker]
  ALB --> EC2[EC2 IaaS Nginx Baseline Host]
  Lambda --> DDB[(Amazon DynamoDB)]
  Lambda --> S3[(S3 Data Lake + KMS)]
  EKS --> RDS[(RDS PostgreSQL Private Subnet)]
  EKS --> Kinesis[Kinesis Data Stream]
  Kinesis --> EMR[EMR Serverless Spark]
  EMR --> Redshift[Redshift Serverless]
  Kinesis --> SageMaker[SageMaker / ML Anomaly Worker]
```

## 2. Virtualization vs. Containerization (Module 1)
| Attribute | Virtual Machine (EC2 `t3.micro`) | Container (Docker / Amazon EKS) |
|---|---|---|
| Isolation | Hypervisor + full Guest OS (`al2023`) | Linux namespaces & cgroups sharing host kernel |
| Startup Latency | 30–90 seconds | 1–3 seconds |
| Packaging | AMI / EBS volume | Lightweight OCI image (`node:22-alpine`, `python:3.13-slim`) |
| Auto Scaling | EC2 Auto Scaling Group | Kubernetes `HorizontalPodAutoscaler` (`k8s/hpa.yaml`) |

### VM Setup (`infra/terraform/compute_eks.tf`)
- Amazon Linux 2023 AMI with IMDSv2 (`http_tokens = "required"`) and encrypted root EBS volume.
- `user_data` installs `nginx` and `docker`, enabling a baseline IaaS web endpoint.

## 3. VPC & Network Layout (`infra/terraform/vpc.tf`)
- **VPC CIDR**: `10.0.0.0/16` across 2 Availability Zones (`ap-south-1a`, `ap-south-1b`).
- **Public Subnets** (`10.0.1.0/24`, `10.0.2.0/24`): Internet Gateway, Application Load Balancer, NAT Gateway, EC2 IaaS node.
- **Private App Subnets** (`10.0.11.0/24`, `10.0.12.0/24`): EKS Managed Node Group (`order-api`, `stream-ml-worker`), outbound internet via NAT Gateway only.
- **Isolated Data Subnets** (`10.0.21.0/24`, `10.0.22.0/24`): RDS PostgreSQL (`db_sg` accepts TCP `5432` strictly from `app_sg`), Redshift Serverless workgroup.

## 4. Microservices & Kubernetes Architecture (`services/`, `k8s/`)
- **`order-api`** (Node.js 22, port `4001`): Validates orders and emits `OrderCreated` stream events.
- **`stream-ml-worker`** (Python 3.13, port `5001`): Computes real-time anomaly scores from service CPU, memory, latency, 5xx %, and RPS.
- **Kubernetes Assets**: `Namespace` (`cloudops`), `ConfigMap`, `Deployment` (non-root securityContext + readiness/liveness probes), `ClusterIP` Services, ALB `Ingress`, and CPU-based `HorizontalPodAutoscaler` (2–8 replicas at 70% CPU).

## 5. Data Flow & Security Model
1. Clients send REST requests over TLS 1.3 to Vercel Serverless APIs or AWS API Gateway.
2. Lambda writes hot telemetry into KMS-encrypted DynamoDB and triggers S3 object ingestion (`raw/` prefix).
3. S3 Lifecycle (`infra/terraform/storage_db.tf`) transitions objects to `STANDARD_IA` after 30 days, `GLACIER` after 90 days, and expires after 365 days.
4. Security groups enforce strict tier isolation (`web_sg` -> `app_sg` -> `db_sg`); IAM roles enforce MFA and permission boundaries.
