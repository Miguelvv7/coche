import type { NextConfig } from "next";

const supabaseUrl = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;

const isDev = process.env.NODE_ENV === "development";
const storageOrigin = supabaseUrl?.origin ?? "";

/**
 * Política de contenido: solo se carga lo propio, el almacenamiento de fotos y el mapa de Google
 * (que además exige un clic). 'unsafe-inline' en scripts es necesario porque las páginas son
 * estáticas y Next.js inserta sus datos en línea; no se puede usar nonce sin perder la caché.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${storageOrigin}`,
  `media-src 'self' blob: ${storageOrigin}`,
  "font-src 'self'",
  `connect-src 'self' ${storageOrigin}${isDev ? " ws:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
]
  .map((d) => d.trim())
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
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
  // Archivos que se leen del disco al generar las imágenes para compartir. Las claves son globs:
  // hay que usar "*" porque "[slug]" se interpretaría como un conjunto de caracteres.
  outputFileTracingIncludes: {
    "/compartir/*": [
      "./public/demo/**",
      "./public/brand/jcl-logo.png",
      "./src/assets/*.ttf",
    ],
    "/api/admin/historia/*": [
      "./public/brand/jcl-logo.png",
      "./src/assets/*.ttf",
    ],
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
