# CloudOps Enterprise Platform

Production-grade cloud infrastructure blueprint, serverless telemetry & ML anomaly detection web app, containerized microservices, Kubernetes manifests, AWS Terraform IaC, and CI/CD pipelines.

## Capstone Modules & Deliverables Map
| Deliverable / Module | Location |
|---|---|
| Live Serverless Web App & Showcase UI | `src/app/`, `src/components/`, `src/lib/` |
| Deliverable 1: Full Cloud Architecture Document | `docs/ARCHITECTURE.md` |
| Deliverable 2: AWS Terraform IaC (VPC, EC2, EKS, S3, RDS, Lambda, IAM, Kinesis, EMR, Redshift, SageMaker) | `infra/terraform/*.tf` |
| Deliverable 3: CI/CD Pipelines | `.github/workflows/ci-cd.yml`, `Jenkinsfile` |
| Deliverable 4: Microservices, Docker & Kubernetes Manifests | `services/`, `k8s/` |
| Deliverable 5: Monitoring & Security Guide + Live Dashboard | `docs/MONITORING_AND_SECURITY.md`, `/api/telemetry` |
| Deliverable 6: Deployed Cloud App + Serverless/ML Endpoints | Deployed on Vercel (`/`, `/api/health`, `/api/telemetry`, `/api/ml-predict`) |
| Deliverable 7: Big Data & ML Pipeline Summary | `docs/BIGDATA_ML_PIPELINE.md`, `services/stream-ml-worker/` |
| Module 8: OutSystems / Mendix No-Code Integration | `docs/NOCODE_OUTSYSTEMS_GUIDE.md` |

## Local Verification
```bash
npm install
npm test
npm run build
```

Run containerized microservices locally:
```bash
docker compose -f services/docker-compose.yml up --build
```

## Deploy Web & Serverless App to Vercel
```bash
npx vercel login
npx vercel --prod
```

## Provision AWS Infrastructure with Terraform (Requires AWS Account & Billing)
> **Cost Warning**: Running `terraform apply` creates billable AWS resources (NAT Gateway, EKS Cluster & Worker Nodes, RDS, Redshift Serverless, Kinesis). Review `infra/terraform/*.tf` and destroy with `terraform destroy` right after demo/screenshots if on a budget.

```bash
cd infra/terraform
terraform init
terraform plan -var="db_password=ChangeMeStrongPass123!" -var="alert_email=you@example.com"
terraform apply -var="db_password=ChangeMeStrongPass123!" -var="alert_email=you@example.com"
```
