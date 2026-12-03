import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  transpilePackages: ["framer-motion"],
  experimental: {
    externalDir: true,
  },
};

export default nextConfig;
