import { CloudOpsDashboard } from "@/components/CloudOpsDashboard";
import { loadRepoAssets } from "@/lib/assets";
import { getTelemetrySnapshot } from "@/lib/telemetry";

export default function HomePage() {
  const initialSnapshot = getTelemetrySnapshot();
  const assets = loadRepoAssets();

  return (
    <main className="min-h-screen">
      <CloudOpsDashboard initialSnapshot={initialSnapshot} assets={assets} />
    </main>
  );
}
