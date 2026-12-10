import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['playwright-core', '@sparticuz/chromium', 'agora-agents', 'agora-token'],
  outputFileTracingIncludes: {
    '/api/guide-call': ['./.wren/media.js', './node_modules/@sparticuz/chromium/bin/**', './node_modules/playwright-core/browsers.json'],
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: rootDir,
  },
  experimental: {
    webpackBuildWorker: true,
    parallelServerBuildTraces: true,
    parallelServerCompiles: true,
  },
};

export default nextConfig;
