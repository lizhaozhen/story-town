import { defineConfig } from 'vite';

// Relative base: the build works at any GitHub Pages path without knowing the repo name.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1600 },
  server: { port: 5180, strictPort: true },
});
