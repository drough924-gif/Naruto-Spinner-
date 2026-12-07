import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds the whole app into one self-contained dist/index.html
// (works from file://, any static host, or as a hosted artifact).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { target: 'es2020', chunkSizeWarningLimit: 4000 },
});
