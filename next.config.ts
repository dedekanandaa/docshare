import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      // App pages: no framing anywhere (clickjacking protection).
      { source: "/((?!api/view/).*)", headers: [...common, { key: "X-Frame-Options", value: "DENY" }] },
      // Rendered documents: framed only by our own preview/share pages (same origin).
      { source: "/api/view/:slug*", headers: [...common, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
};

export default nextConfig;
