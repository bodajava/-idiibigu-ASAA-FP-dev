import type { NextConfig } from "next";
import { readFileSync } from "fs";
import { join } from "path";

// Single source of truth: version comes from package.json
const pkg = JSON.parse(readFileSync(join(__dirname, "package.json"), "utf8"));

const nextConfig: NextConfig = {
  output: "export",
  // Export each route as folder/index.html so clean URLs (/login, /dashboard)
  // work when served by the backend's static file server
  trailingSlash: true,
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  devIndicators: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
  },
};

export default nextConfig;
