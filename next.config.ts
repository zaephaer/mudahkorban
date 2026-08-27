import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Produces a minimal, self-contained build (server + only the deps it
  // actually needs) so the Docker image doesn't have to ship full node_modules.
  output: 'standalone',
};

export default nextConfig;
