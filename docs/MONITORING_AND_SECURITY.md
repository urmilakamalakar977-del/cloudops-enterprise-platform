# Security, IAM, Encryption & Monitoring Guide

## 1. IAM & Least-Privilege Security (`infra/terraform/security_monitoring.tf`)
- **Permission Boundaries**: `aws_iam_policy.permission_boundary` prevents operator roles (`devops-operator`) from creating IAM users, escalating privileges, or scheduling KMS key deletion.
- **MFA Enforcement**: Trust policy requires `"aws:MultiFactorAuthPresent": "true"` before assuming operational roles.
- **Service-Specific Roles**:
  - `lambda_exec` only allows CloudWatch Logs writes and `dynamodb:PutItem`/`GetItem` on the specific telemetry table ARN.
  - `eks_cluster` and `eks_nodes` attach strictly AWS-managed EKS cluster/worker/CNI/ECR read-only policies.

## 2. Encryption at Rest & In Transit
- **At Rest**: Customer-Managed KMS Key (`aws_kms_key.data` with automatic key rotation enabled) encrypts S3 Data Lake buckets, RDS PostgreSQL storage, DynamoDB tables, Redshift Serverless, and EC2 root EBS volumes.
- **S3 Public Access Block**: All four public access flags (`block_public_acls`, `block_public_policy`, `ignore_public_acls`, `restrict_public_buckets`) are `true`.
- **In Transit**: API Gateway, Vercel HTTPS endpoints, and ALB Ingress enforce TLS 1.2/1.3; RDS resides inside isolated private subnets without public IPs.

## 3. Monitoring Dashboards & Alerting
- **Live Portal Monitoring**: The deployed web portal exposes `/api/health` and `/api/telemetry`, evaluating SLA thresholds in real time:
  - `CloudOps-HighCPUUtilization` (`CRITICAL`): CPU > 80%
  - `CloudOps-High5xxErrorRate` (`CRITICAL`): 5xx error rate > 2%
  - `CloudOps-HighP95Latency` (`WARNING`): Latency > 400 ms
  - `CloudOps-HighMemoryPressure` (`WARNING`): Memory > 85%
- **AWS CloudWatch Dashboard (`aws_cloudwatch_dashboard.main`)**: Tracks EC2 CPU utilization and Lambda invocations/errors.
- **Alarms & Billing Guardrail**:
  - `ec2-high-cpu` (> 80% for 2x5m periods) -> SNS Email
  - `lambda-errors` (> 2 errors/min) -> SNS Email
  - `aws_budgets_budget.monthly_cost` -> alerts at 80% of `$20/month` threshold.
