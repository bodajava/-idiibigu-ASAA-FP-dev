import type { NextConfig } from "next";
import { readFileSync } from "fs";
import { join } from "path";

// Single source of truth: version comes from package.json
const pkg = JSON.parse(readFileSync(join(__dirname, "package.json"), "utf8"));

const nextConfig: NextConfig = {
  output: "export",
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  devIndicators: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
  },
};

export default nextConfig;
