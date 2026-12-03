import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets 127.0.0.1 load dev assets, so a second "device" (separate storage) can test the guest flow locally.
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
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
