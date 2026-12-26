import path from "node:path";
import type { NextConfig } from "next";

const isNextVercelBuild =
  process.env.VERCEL === "1" || process.env.VIVACOCO_NEXT_BUILD === "1";

const shimAbsolutePath = path.resolve(
  process.cwd(),
  "lib/cf-workers-vercel-shim.ts",
);

const nextConfig: NextConfig = {
  ...(isNextVercelBuild
    ? {
        turbopack: {
          resolveAlias: {
            "cloudflare:workers": "./lib/cf-workers-vercel-shim.ts",
          },
        },
        webpack(config) {
          config.resolve = config.resolve || {};
          config.resolve.alias = {
            ...(config.resolve.alias || {}),
            "cloudflare:workers": shimAbsolutePath,
          };
          return config;
        },
      }
    : {}),
};

export default nextConfig;
