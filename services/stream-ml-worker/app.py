from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import math
import os


BASELINE = {
    "cpuPercent": 42.0,
    "memoryPercent": 54.0,
    "latencyMs": 115.0,
    "errorRatePercent": 0.35,
    "requestsPerSec": 320.0,
}


def validate_payload(payload: object) -> dict[str, float]:
    if not isinstance(payload, dict):
        raise ValueError("Request body must be a JSON object.")

    def num(key: str, low: float, high: float, default: float | None = None) -> float:
        raw = payload.get(key, default)
        if raw is None or isinstance(raw, bool):
            raise ValueError(f"Field '{key}' is required.")
        val = float(raw)
        if not math.isfinite(val) or val < low or val > high:
            raise ValueError(f"Field '{key}' must be between {low} and {high}.")
        return val

    return {
        "cpuPercent": num("cpuPercent", 0.0, 100.0),
        "memoryPercent": num("memoryPercent", 0.0, 100.0),
        "latencyMs": num("latencyMs", 0.0, 60000.0),
        "errorRatePercent": num("errorRatePercent", 0.0, 100.0, 0.0),
        "requestsPerSec": num("requestsPerSec", 0.0, 1000000.0, 100.0),
    }


def score_metrics(metrics: dict[str, float]) -> dict[str, object]:
    weights = {
        "errorRatePercent": max(0.0, (metrics["errorRatePercent"] - BASELINE["errorRatePercent"]) / 3.5) * 0.35,
        "latencyMs": max(0.0, (metrics["latencyMs"] - BASELINE["latencyMs"]) / 350.0) * 0.25,
        "cpuPercent": max(0.0, (metrics["cpuPercent"] - BASELINE["cpuPercent"]) / 45.0) * 0.20,
        "memoryPercent": max(0.0, (metrics["memoryPercent"] - BASELINE["memoryPercent"]) / 40.0) * 0.12,
        "requestsPerSec": max(0.0, (metrics["requestsPerSec"] - BASELINE["requestsPerSec"]) / 1200.0) * 0.08,
    }
    raw_score = sum(weights.values())
    anomaly_score = round(1.0 - math.exp(-raw_score * 1.4), 3)
    status = "ANOMALY" if anomaly_score >= 0.65 else "ELEVATED" if anomaly_score >= 0.35 else "NORMAL"
    return {
        "model": "stream-ml-worker-v1",
        "anomalyScore": anomaly_score,
        "status": status,
        "confidence": round(0.82 + min(0.16, anomaly_score * 0.16), 2),
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, data: dict[str, object]) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send(200, {"status": "ok", "service": "stream-ml-worker"})
        else:
            self._send(404, {"error": "Not found"})

    def do_POST(self) -> None:
        if self.path != "/score":
            self._send(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 65536)).decode("utf-8")
            metrics = validate_payload(json.loads(raw or "{}"))
            self._send(200, score_metrics(metrics))
        except (ValueError, json.JSONDecodeError) as exc:
            self._send(400, {"error": str(exc)})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5001"))
    print(f"stream-ml-worker listening on :{port}")
    HTTPServer(("0.0.0.0", port), Handler).serve_forever()
