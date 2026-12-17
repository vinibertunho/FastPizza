import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: "https://expert-steelblue-badger-91.hostingersite.com/api/:path*",
    }];
  },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
