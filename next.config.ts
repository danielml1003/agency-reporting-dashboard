import type { NextConfig } from "next";

// Design Decision 14: pages that read the session render on every request.
// Cache Components stays off: its prerendered shells, and the earlier routes it
// keeps hidden in the DOM after navigation, would let one brand's page outlive
// its session on a shared browser.
const nextConfig: NextConfig = {
  experimental: {
    // Gate 2 answers 403 through forbidden(), which needs this flag in Next 16.
    authInterrupts: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
