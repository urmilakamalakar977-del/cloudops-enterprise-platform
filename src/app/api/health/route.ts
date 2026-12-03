import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    service: "cloudops-control-plane",
    runtime: process.env.VERCEL ? "vercel-serverless" : "node-local",
    region: process.env.VERCEL_REGION ?? "ap-south-1",
    timestamp: new Date().toISOString(),
  });
}
