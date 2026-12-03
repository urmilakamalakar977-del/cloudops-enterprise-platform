import json
import os
import boto3

dynamodb = boto3.resource("dynamodb")


def handler(event, context):
    table_name = os.environ["TELEMETRY_TABLE"]
    table = dynamodb.Table(table_name)

    body = event.get("body")
    if isinstance(body, str):
        payload = json.loads(body or "{}")
    elif isinstance(body, dict):
        payload = body
    else:
        payload = event

    service = str(payload.get("service", "unknown-service"))[:64]
    timestamp = str(payload.get("timestamp", context.aws_request_id))

    table.put_item(
        Item={
            "service": service,
            "timestamp": timestamp,
            "cpuPercent": str(payload.get("cpuPercent", 0)),
            "latencyMs": str(payload.get("latencyMs", 0)),
        }
    )

    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps({"status": "ingested", "service": service, "timestamp": timestamp}),
    }
