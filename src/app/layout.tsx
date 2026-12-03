import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudOps Enterprise Platform | AWS Infrastructure, DevOps & ML Ecosystem",
  description:
    "Production-style cloud infrastructure blueprint, live serverless telemetry & ML anomaly APIs, Kubernetes microservices, Terraform IaC, and CI/CD showcase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-sky-500/30 selection:text-sky-200">
        {children}
      </body>
    </html>
  );
}
