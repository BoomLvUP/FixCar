import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @ts-ignore
  allowedDevOrigins: ["*.trycloudflare.com", "localhost:3000", "192.168.1.124:3000"],
  experimental: {
    serverActions: {
      allowedOrigins: ["*.trycloudflare.com", "*.loca.lt", "localhost:3000", "192.168.1.124:3000"],
    },
  },
};

export default nextConfig;
