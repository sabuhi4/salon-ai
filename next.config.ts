import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The old demo video link was sent to salons, so it must keep working.
  redirects: async () => [
    { source: "/demo/salon-ai-demo.mp4", destination: "/demo/northfield-labs-demo.mp4", permanent: false },
  ],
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
