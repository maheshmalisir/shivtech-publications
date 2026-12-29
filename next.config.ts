import type { NextConfig } from "next";

// Some hosts pass requests on under another name; the store's own address is always allowed to send forms.
const own = process.env.SITE_URL ? [new URL(process.env.SITE_URL).host] : [];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  typescript: { tsconfigPath: "tsconfig.build.json" }, // leaves out tests and tools, which a host may not install
  output: process.env.STANDALONE ? "standalone" : undefined, // set by scripts/package.sh
  outputFileTracingIncludes: { "/*": ["./drizzle/**/*"] }, // the server creates the tables from these at start
  // The proxy (site password) buffers uploads, and cuts them at 10 MB unless told otherwise.
  experimental: { serverActions: { bodySizeLimit: "12mb", allowedOrigins: own }, proxyClientMaxBodySize: "13mb" },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
};

export default nextConfig;
