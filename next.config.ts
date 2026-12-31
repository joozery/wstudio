import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The project lives on an external USB drive, where Turbopack's dev cache
    // writes can retrigger the file watcher and cause a reload loop.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
