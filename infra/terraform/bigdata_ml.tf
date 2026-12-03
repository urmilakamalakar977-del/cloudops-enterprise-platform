# Module 7: Real-Time Streaming (Kinesis), Big Data (EMR + Redshift) & ML (SageMaker)

resource "aws_kinesis_stream" "telemetry" {
  name             = "${var.project_name}-telemetry-stream"
  retention_period = 24

  stream_mode_details {
    stream_mode = "ON_DEMAND"
  }
}

resource "aws_emrserverless_application" "spark" {
  name          = "${var.project_name}-spark-etl"
  release_label = "emr-7.1.0"
  type          = "SPARK"

  maximum_capacity {
    cpu    = "8 vCPU"
    memory = "32 GB"
  }

  auto_stop_configuration {
    enabled              = true
    idle_timeout_minutes = 15
  }
}

resource "aws_redshiftserverless_namespace" "warehouse" {
  namespace_name = "${var.project_name}-ns"
  db_name        = "analytics"
  admin_username = "analytics_admin"
  kms_key_id     = aws_kms_key.data.arn
}

resource "aws_redshiftserverless_workgroup" "warehouse" {
  namespace_name      = aws_redshiftserverless_namespace.warehouse.namespace_name
  workgroup_name      = "${var.project_name}-wg"
  base_capacity       = 8
  subnet_ids          = aws_subnet.private_db[*].id
  security_group_ids  = [aws_security_group.db_sg.id]
  publicly_accessible = false
}

resource "aws_iam_role" "sagemaker_exec" {
  name = "${var.project_name}-sagemaker-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "sagemaker.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "sagemaker_full" {
  role       = aws_iam_role.sagemaker_exec.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSageMakerFullAccess"
}

resource "aws_sagemaker_model" "anomaly_detector" {
  name               = "${var.project_name}-anomaly-model"
  execution_role_arn = aws_iam_role.sagemaker_exec.arn

  primary_container {
    image          = "683313688378.dkr.ecr.${var.aws_region}.amazonaws.com/sagemaker-scikit-learn:1.2-1-cpu-py3"
    model_data_url = "s3://${aws_s3_bucket.datalake.bucket}/models/anomaly-scorer/model.tar.gz"
  }
}
