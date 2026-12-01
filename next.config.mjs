/** @type {import('next').NextConfig} */
const isVercel = process.env.VERCEL === "1";
const backend = process.env.BACKEND_URL || (isVercel ? "" : "http://127.0.0.1:8000");

const nextConfig = {
  reactStrictMode: true,
  experimental: { cpus: 1 },
  async rewrites() {
    // Vercel does not run the bundled FastAPI service. Only proxy when a real
    // separately-hosted backend URL has been configured.
    if (!backend) return [];
    return [
      { source: "/service/:path*", destination: `${backend}/:path*` },
      { source: "/realtime/:path*", destination: `${backend}/ws/:path*` },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-DNS-Prefetch-Control", value: "off" },
    ] }];
  },
};

export default nextConfig;
