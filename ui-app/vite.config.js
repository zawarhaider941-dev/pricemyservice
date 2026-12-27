import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  mode: 'production',
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    mode: 'production',
    outDir: resolve(root, '../dist/assets/pms-ui'),
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: 'esbuild',
    lib: {
      entry: resolve(root, 'src/main.jsx'),
      name: 'PriceMyServiceUI',
      formats: ['iife'],
      fileName: () => 'pms-ui.js',
    },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
