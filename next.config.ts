import type { NextConfig } from "next";

const config: NextConfig = {
  // Keep framework-generated notes out of the owner's AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  devIndicators: false,
  typedRoutes: true,
  images: { formats: ["image/avif", "image/webp"] },
};

export default config;
