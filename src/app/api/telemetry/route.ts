import { NextResponse } from "next/server";
import {
  getTelemetrySnapshot,
  predictAnomaly,
  recordTelemetryEvent,
  validateTelemetryInput,
} from "@/lib/telemetry";

export async function GET() {
  return NextResponse.json(getTelemetrySnapshot());
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = validateTelemetryInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const sample = recordTelemetryEvent(parsed.data);
  const prediction = predictAnomaly(sample);
  const snapshot = getTelemetrySnapshot();

  return NextResponse.json({ sample, prediction, snapshot }, { status: 201 });
}
