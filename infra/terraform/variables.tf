variable "project_name" {
  type        = string
  default     = "cloudops-enterprise"
  description = "Resource prefix for all CloudOps AWS components."
}

variable "environment" {
  type        = string
  default     = "prod"
  description = "Deployment environment label."
}

variable "aws_region" {
  type        = string
  default     = "ap-south-1"
  description = "Primary AWS region."
}

variable "vpc_cidr" {
  type        = string
  default     = "10.0.0.0/16"
  description = "CIDR block for the multi-tier VPC."
}

variable "db_password" {
  type        = string
  sensitive   = true
  description = "Master password for RDS PostgreSQL (supply via TF_VAR_db_password)."
}

variable "alert_email" {
  type        = string
  default     = "ops-alerts@example.com"
  description = "Email subscribed to CloudWatch and billing SNS alerts."
}

variable "monthly_budget_usd" {
  type        = number
  default     = 20
  description = "Monthly AWS estimated charge alarm threshold in USD."
}
