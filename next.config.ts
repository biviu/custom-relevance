import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/site";

const nextConfig: NextConfig = {
  // Emits .next/standalone with a minimal server.js for the Docker image used on Railway.
  output: "standalone",
  // Served at biviu.com/maps, which the biviu.com worker forwards here.
  basePath: BASE_PATH,
  async rewrites() {
    // PostHog stays at the root /ingest (basePath: false). On biviu.com the
    // website worker answers /ingest before this app sees it; these rewrites
    // cover local runs and the Railway domain.
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
        basePath: false,
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
        basePath: false,
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
        basePath: false,
      },
    ];
  },
  async redirects() {
    // The map used to live at /map; old links keep their ?factor=.
    return [{ source: "/map", destination: "/", permanent: true }];
  },
  // PostHog capture endpoints use trailing slashes and must not be redirected.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
