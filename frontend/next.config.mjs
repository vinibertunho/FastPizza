/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { cpus: 2 },
  reactStrictMode: true,
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: "https://expert-steelblue-badger-91.hostingersite.com/api/:path*",
    }];
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests" },
    ];
    if (process.env.NODE_ENV === "production")
      headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
    return [{ source: "/:path*", headers }];
  },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
