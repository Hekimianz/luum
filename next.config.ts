import type { NextConfig } from "next";

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL;
const config: NextConfig = {
  // Keep framework-generated notes out of the owner's AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: "5mb" } },
  poweredByHeader: false,
  devIndicators: false,
  typedRoutes: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: storage?.startsWith("https://")
      ? [new URL("/storage/v1/object/public/catalog-photos/**", storage)]
      : [],
  },
};

export default config;
