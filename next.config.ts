import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  // Standalone output: the Docker image only needs .next/standalone, not
  // the full node_modules tree.
  output: "standalone",
  // Cache Components (PPR) is intentionally left off for this foundational
  // phase: it forces every session/cookie read behind a Suspense boundary,
  // which adds real complexity for little benefit before the app has any
  // content worth statically caching. Revisit once the catalog (Phase 2)
  // needs ISR.
  experimental: {
    serverActions: {
      // Photos envoyées depuis un téléphone en un seul formulaire produit :
      // la compression côté navigateur réduit déjà beaucoup la taille, mais
      // on garde de la marge au cas où (défaut Next : 1 Mo, trop juste).
      bodySizeLimit: "10mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // CSP itself is set per-request in proxy.ts (it needs a fresh nonce
        // each time); the rest of the hardening headers are static.
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
