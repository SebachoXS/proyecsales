import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El proyecto no usa ESLint en el Sprint 1; la verificación de tipos sí se ejecuta en el build.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
