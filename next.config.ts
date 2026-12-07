import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Produces a minimal, self-contained build (server + only the deps it
  // actually needs) so the Docker image doesn't have to ship full node_modules.
  // Skipped on Vercel (which sets VERCEL=1 at build time): Vercel packages the
  // app itself, and standalone output breaks its build step (missing
  // .next/next-server.js.nft.json).
  output: process.env.VERCEL ? undefined : 'standalone',
  images: {
    // AI Studio prototype content images (placeholder stock photos, same as
    // the source prototype uses) — swap for real PIJM photography before launch.
    remotePatterns: [{ protocol: 'https', hostname: 'lh3.googleusercontent.com' }],
  },
};

export default nextConfig;
