import type { NextConfig } from "next";

const supabaseUrl = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    localPatterns: [
      { pathname: "/media/**", search: "" },
      { pathname: "/brand/**", search: "" },
      { pathname: "/hero/**", search: "" },
      { pathname: "/demo/**", search: "" },
    ],
    remotePatterns: supabaseUrl
      ? [{ protocol: "https", hostname: supabaseUrl.hostname, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  async redirects() {
    // Alias habituales → URLs canónicas
    return [
      { source: "/coches", destination: "/vehiculos", permanent: true },
      { source: "/stock", destination: "/vehiculos", permanent: true },
      // El centro de lavado ya no forma parte de la web
      { source: "/lavado", destination: "/", permanent: true },
      { source: "/centro-de-lavado", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
