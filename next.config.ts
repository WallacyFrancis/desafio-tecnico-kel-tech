import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite sobrescrever via NEXT_DIST_DIR quando .next/dev foi criado como root (Docker)
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  experimental: {
    // Aumenta buffer do body quando proxy/middleware clona a requisição (default ~10MB no Next 16)
    proxyClientMaxBodySize: "30mb",
  },
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
