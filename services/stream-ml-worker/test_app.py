import importlib.util
from pathlib import Path
import unittest


def load_app():
    app_path = Path(__file__).resolve().parent / "app.py"
    spec = importlib.util.spec_from_file_location("stream_ml_worker_app", app_path)
    module = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(module)
    return module


class StreamMlWorkerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.mod = load_app()

    def test_normal_metrics(self) -> None:
        validated = self.mod.validate_payload(
            {"cpuPercent": 40, "memoryPercent": 50, "latencyMs": 100, "errorRatePercent": 0.2, "requestsPerSec": 300}
        )
        result = self.mod.score_metrics(validated)
        self.assertEqual(result["status"], "NORMAL")
        self.assertLess(result["anomalyScore"], 0.35)

    def test_anomaly_metrics(self) -> None:
        validated = self.mod.validate_payload(
            {"cpuPercent": 94, "memoryPercent": 88, "latencyMs": 820, "errorRatePercent": 6.0, "requestsPerSec": 1300}
        )
        result = self.mod.score_metrics(validated)
        self.assertEqual(result["status"], "ANOMALY")
        self.assertGreaterEqual(result["anomalyScore"], 0.65)

    def test_invalid_cpu_rejected(self) -> None:
        with self.assertRaises(ValueError):
            self.mod.validate_payload({"cpuPercent": 150, "memoryPercent": 50, "latencyMs": 100})


if __name__ == "__main__":
    unittest.main()
