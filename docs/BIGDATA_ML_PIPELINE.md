# Big Data, Real-Time Streaming & ML Pipeline Summary

## 1. Streaming Ingestion (`aws_kinesis_stream.telemetry`)
- On-demand **Amazon Kinesis Data Stream** (`cloudops-enterprise-telemetry-stream`, 24h retention) captures telemetry and order events from `order-api` and API Gateway.

## 2. Batch ETL & Cloud Data Lake (`aws_emrserverless_application.spark`)
- **EMR Serverless (Spark `emr-7.1.0`)**: Processes raw JSON streams from S3 (`raw/`), compacts partitions into Parquet, and loads daily service aggregates into **Amazon Redshift Serverless** (`analytics` database in private subnets).
- **S3 Lifecycle Automation**: Transitions raw objects to `STANDARD_IA` (30 days) and `GLACIER` (90 days) for cost optimization.

## 3. ML Anomaly Detection & Automated Inference
- **Live Serverless Predictor (`POST /api/ml-predict`) & Microservice (`services/stream-ml-worker/app.py`)**:
  Evaluates 5 operational signals (`cpuPercent`, `memoryPercent`, `latencyMs`, `errorRatePercent`, `requestsPerSec`) against production envelopes to classify workloads as `NORMAL` (< 0.35), `ELEVATED` (0.35–0.64), or `ANOMALY` (>= 0.65), returning ranked feature contributions and SRE remediation actions.
- **Cloud Serving (`aws_sagemaker_model.anomaly_detector`)**: Configures a SageMaker scikit-learn container referencing `s3://<datalake>/models/anomaly-scorer/model.tar.gz` for scalable batch/real-time endpoint deployment in AWS.
