import { NextResponse } from "next/server";
import { predictAnomaly, validateTelemetryInput } from "@/lib/telemetry";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const payload =
    body && typeof body === "object"
      ? { service: "ml-inference-probe", ...(body as Record<string, unknown>) }
      : body;

  const parsed = validateTelemetryInput(payload);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const prediction = predictAnomaly(parsed.data);
  return NextResponse.json({
    model: "cloudops-anomaly-scorer-v1",
    input: parsed.data,
    prediction,
    evaluatedAt: new Date().toISOString(),
  });
}
