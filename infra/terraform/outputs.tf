output "vpc_id" {
  value = aws_vpc.main.id
}

output "ec2_web_public_ip" {
  value = aws_instance.web_iaas.public_ip
}

output "s3_datalake_bucket" {
  value = aws_s3_bucket.datalake.bucket
}

output "rds_endpoint" {
  value     = aws_db_instance.postgres.endpoint
  sensitive = true
}

output "api_gateway_url" {
  value = aws_apigatewayv2_api.serverless_api.api_endpoint
}

output "eks_cluster_name" {
  value = aws_eks_cluster.main.name
}

output "kinesis_stream_arn" {
  value = aws_kinesis_stream.telemetry.arn
}
