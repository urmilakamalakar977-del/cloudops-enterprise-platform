import fs from "node:fs";
import path from "node:path";

export interface RepoAsset {
  id: string;
  title: string;
  category: "Terraform IaC" | "Kubernetes" | "CI/CD" | "Microservices" | "Documentation";
  relativePath: string;
  language: string;
  content: string;
}

const ASSET_SPECS: Array<Omit<RepoAsset, "content">> = [
  {
    id: "tf-vpc",
    title: "VPC, Subnets, IGW & NAT Gateway",
    category: "Terraform IaC",
    relativePath: "infra/terraform/vpc.tf",
    language: "hcl",
  },
  {
    id: "tf-compute",
    title: "EC2 Web Server & EKS Cluster",
    category: "Terraform IaC",
    relativePath: "infra/terraform/compute_eks.tf",
    language: "hcl",
  },
  {
    id: "tf-storage",
    title: "S3 Lifecycle, KMS, RDS & DynamoDB",
    category: "Terraform IaC",
    relativePath: "infra/terraform/storage_db.tf",
    language: "hcl",
  },
  {
    id: "tf-serverless",
    title: "AWS Lambda & API Gateway",
    category: "Terraform IaC",
    relativePath: "infra/terraform/serverless.tf",
    language: "hcl",
  },
  {
    id: "tf-security",
    title: "IAM Policies, CloudWatch & Billing Alerts",
    category: "Terraform IaC",
    relativePath: "infra/terraform/security_monitoring.tf",
    language: "hcl",
  },
  {
    id: "tf-bigdata",
    title: "Kinesis, Redshift, EMR & SageMaker",
    category: "Terraform IaC",
    relativePath: "infra/terraform/bigdata_ml.tf",
    language: "hcl",
  },
  {
    id: "k8s-order",
    title: "Order API Deployment & Service",
    category: "Kubernetes",
    relativePath: "k8s/order-api-deployment.yaml",
    language: "yaml",
  },
  {
    id: "k8s-ml",
    title: "Stream ML Worker Deployment",
    category: "Kubernetes",
    relativePath: "k8s/stream-ml-deployment.yaml",
    language: "yaml",
  },
  {
    id: "k8s-ingress",
    title: "ALB Ingress & HPA Autoscaling",
    category: "Kubernetes",
    relativePath: "k8s/ingress.yaml",
    language: "yaml",
  },
  {
    id: "cicd-gha",
    title: "GitHub Actions CI/CD Pipeline",
    category: "CI/CD",
    relativePath: ".github/workflows/ci-cd.yml",
    language: "yaml",
  },
  {
    id: "cicd-jenkins",
    title: "Jenkins Declarative Pipeline",
    category: "CI/CD",
    relativePath: "Jenkinsfile",
    language: "groovy",
  },
  {
    id: "ms-compose",
    title: "Docker Compose Microservices Stack",
    category: "Microservices",
    relativePath: "services/docker-compose.yml",
    language: "yaml",
  },
  {
    id: "ms-ml",
    title: "Python Stream & ML Worker",
    category: "Microservices",
    relativePath: "services/stream-ml-worker/app.py",
    language: "python",
  },
  {
    id: "doc-arch",
    title: "Full Cloud Architecture Document",
    category: "Documentation",
    relativePath: "docs/ARCHITECTURE.md",
    language: "markdown",
  },
  {
    id: "doc-sec",
    title: "Security, IAM & Monitoring Guide",
    category: "Documentation",
    relativePath: "docs/MONITORING_AND_SECURITY.md",
    language: "markdown",
  },
  {
    id: "doc-ml",
    title: "Big Data & ML Pipeline Summary",
    category: "Documentation",
    relativePath: "docs/BIGDATA_ML_PIPELINE.md",
    language: "markdown",
  },
  {
    id: "doc-nocode",
    title: "OutSystems / Mendix No-Code Integration",
    category: "Documentation",
    relativePath: "docs/NOCODE_OUTSYSTEMS_GUIDE.md",
    language: "markdown",
  },
];

export function loadRepoAssets(): RepoAsset[] {
  const root = process.cwd();
  return ASSET_SPECS.map((spec) => {
    const fullPath = path.join(root, spec.relativePath);
    let content = "// File pending generation";
    try {
      content = fs.readFileSync(fullPath, "utf8");
    } catch {
      content = `// Unable to read ${spec.relativePath}`;
    }
    return { ...spec, content };
  });
}
