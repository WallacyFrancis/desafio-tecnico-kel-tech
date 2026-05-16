import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite sobrescrever via NEXT_DIST_DIR quando .next/dev foi criado como root (Docker)
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
