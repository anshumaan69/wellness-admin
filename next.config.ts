import type { NextConfig } from "next";

const backendPort = process.env.BACKEND_PORT || "4005";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `http://localhost:${backendPort}/api/v1/:path*`,
      },
      {
        source: "/health",
        destination: `http://localhost:${backendPort}/health`,
      },
      {
        source: "/metrics",
        destination: `http://localhost:${backendPort}/metrics`,
      },
    ];
  },
};

export default nextConfig;
