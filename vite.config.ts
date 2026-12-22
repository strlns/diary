import { packageSource } from './bin/source.ts';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: 'frontend',
  plugins: [{ name:'diary-source', writeBundle:()=>packageSource() }],
  base: './',
  publicDir: false,
  build: {
    outDir: '../public/assets',
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./frontend/main.tsx', import.meta.url)),
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: info => info.names.some(name => name.endsWith('.css')) ? 'app.css' : '[name]-[hash][extname]',
      },
    },
  },
});
