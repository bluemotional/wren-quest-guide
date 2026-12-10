import { build } from 'esbuild';
await build({
  entryPoints: ['server/media-worker.ts'],
  outfile: '.wren/media.js',
  bundle: true,
  minify: true,
  platform: 'browser',
  format: 'iife',
  target: 'chrome120',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'silent',
});
