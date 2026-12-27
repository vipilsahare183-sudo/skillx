import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["node:sqlite"],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
