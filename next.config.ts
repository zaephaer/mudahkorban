import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Produces a minimal, self-contained build (server + only the deps it
  // actually needs) so the Docker image doesn't have to ship full node_modules.
  output: 'standalone',
  images: {
    // AI Studio prototype content images (placeholder stock photos, same as
    // the source prototype uses) — swap for real PIJM photography before launch.
    remotePatterns: [{ protocol: 'https', hostname: 'lh3.googleusercontent.com' }],
  },
};

export default nextConfig;
