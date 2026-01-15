# Cloud Architecture — AQI Project (AWS reference)

This document describes a recommended cloud architecture for the AQI project, with detailed flows for ingestion, training, serving, CI/CD and monitoring. The diagram source is available at `documentation/diagrams/cloud_architecture.puml`.

## Overview

Core ideas:
- Use managed container orchestration (EKS or ECS Fargate) to serve the FastAPI inference service.
- Store raw station CSVs and model artifacts in S3.
- Run training jobs on a scheduler or on-demand using AWS Batch, ECS tasks, or SageMaker.
- Use a CI/CD pipeline (GitHub Actions) to build Docker images, push to ECR, run tests and deploy to the cluster.
- Use Secrets Manager/Parameter Store for credentials and CloudWatch for logging & metrics.

## Components & Responsibilities

- Route53 / ALB: public DNS + TLS termination; ALB routes to service running in private subnets.
- EKS / ECS (Cluster): runs FastAPI app inside containers; pods/tasks fetch models and mapping at startup; autoscale.
- S3 (Raw Data): central storage for incoming CSV station files (`/data/` bucket prefix). Can be the source-of-truth for retraining.
- S3 (Models): persistent model store for trained artifacts, JSON mapping files (`location_mapping.json`), and feature schema.
- Trainer: batch compute using AWS Batch, ECS task or SageMaker Training; reads from S3 (raw), runs ETL/training, writes artifacts to S3.
- CI/CD (GitHub Actions): builds container images, push to ECR, optionally triggers training and deploys updated images to the cluster.
- Secrets Manager / Parameter Store: store DB credentials, API keys, and model encryption keys.
- CloudWatch / Observability: logs, metrics, alarms and dashboards for latency, error rate, input distribution and model performance.
- Database (optional): RDS or DynamoDB for storing prediction history, audit logs, or aggregated metrics.

## Data Flow (detailed)

1. Data onboarding
   - Raw station CSVs are uploaded to S3 (manually or via an ingestion job).
   - A scheduled job validates and copies raw files into a preprocessed prefix or triggers a preprocessing pipeline.

2. Preprocessing & Training
   - Trainer reads raw CSV files from S3, applies normalization (`normalize_city_name()`), resamples by `location`, trims outliers and generates features.
   - Trainer calculates AQI (via `calculate_aqi_pm25()`), builds `df_model`, trains models (XGBoost / RandomForest) and computes evaluation metrics.
   - Successful training writes artifacts to S3:
     - `models/model_xgboost_v{ver}.pkl`
     - `models/location_mapping.json`
     - `models/feature_columns.json`
   - Trainer emits training metrics to CloudWatch and optionally stores training metadata in DB.

3. Serving / Inference
   - On container start, the FastAPI app loads `location_mapping.json` and model binaries from S3 (or from local volume if baked into the image).
   - Client (Angular) invokes POST `/predict` on ALB; ALB routes to FastAPI pods/tasks.
   - FastAPI validates the `city` field, maps city -> `location_code`, assembles features in the expected order and runs prediction.
   - The service stores optional prediction records to DB and outputs logs/metrics to CloudWatch.

4. CI/CD & Model Promotion
   - GitHub Actions builds image -> pushes to ECR -> runs tests -> deploys to cluster (rolling update).
   - Optionally, CI can trigger an automated training run (e.g., nightly) and publish newly trained models to S3.
   - For model promotion, use versioned S3 keys and update a pointer (e.g., `models/current.json`) that the API checks regularly (or implement admin reload endpoint).

## Security & IAM

- Use least-privilege IAM roles for:
  - Cluster nodes/tasks: read access to S3 model/data prefixes, CloudWatch publish rights.
  - Trainer role: read raw data, write model artifacts.
  - CI role: push to ECR and trigger deploys (via OIDC/GitHub Actions).
- Put secrets (DB passwords, API keys) in Secrets Manager; do not store secrets in S3.
- Use TLS for all external traffic; ALB handles certs (ACM) for `api.aqi.example.com`.

## Observability & Monitoring

- CloudWatch for logs and custom metrics (prediction latency, input missing-percent, distribution stats).
- Create alarms for:
  - Error rate > threshold
  - Prediction latency high
  - Drift: input distribution deviates beyond configured thresholds
- Export metrics to a visualization tool (CloudWatch dashboards, Grafana).

## Scaling & Cost

- Use autoscaling for the cluster (target-based scaling for pods / tasks) and right-size instance types.
- For training, use spot instances for large batch workloads to reduce cost, or SageMaker Managed Training with instance lifecycle management.

## Alternatives & Notes

- Managed ML alternative: AWS SageMaker for fully managed training, model registry and endpoints.
- Bare-metal / single-host alternative: run the FastAPI service on EC2 and schedule cron training jobs.
- If you prefer GCP/Azure, map components accordingly (GCS -> S3, Cloud Run/GKE -> EKS, Cloud Build -> GitHub Actions).

## Operational checklist (runbook)

1. New data arrives in S3 under `s3://aqi-raw/<city>/`.
2. Trigger preprocessing job / or manual notebook run to verify data health.
3. Start training job (batch / ECS task / SageMaker) and watch CloudWatch logs.
4. After artifact creation, update `models/current.json` with new model pointer and deploy or send API reload signal.
5. Run smoke tests and verify metrics on CloudWatch.
