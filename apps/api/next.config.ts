import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@wayfare/shared", "@wayfare/ui"],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
