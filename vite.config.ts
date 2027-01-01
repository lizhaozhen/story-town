import { defineConfig, loadEnv } from 'vite';
import { publicKey } from './src/cloud/key';

// Relative base: the build works at any GitHub Pages path without knowing the repo name.
export default defineConfig(({ mode }) => {
  // Stop before a secret key can end up in the public files.
  publicKey(loadEnv(mode, process.cwd(), 'VITE_').VITE_CLOUD_KEY ?? '');
  return {
    base: './',
    build: { chunkSizeWarningLimit: 1800 },
    server: { port: 5180, strictPort: true },
  };
});
