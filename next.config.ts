import type { NextConfig } from "next";
const prod = process.env.NODE_ENV === "production";
const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg", "sharp"],
  experimental: { serverActions: { bodySizeLimit: "4400kb" } },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
      ...(prod ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
    ];
    return [
      { source: "/:path*", headers: base },
      { source: "/video/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};
export default config;
