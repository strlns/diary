import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: 'frontend',
  base: './',
  publicDir: false,
  build: {
    outDir: '../public/assets',
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./frontend/main.tsx', import.meta.url)),
      output: {
        // The entry URL carries a release query. Importing ./app.js from a lazy
        // chunk would start a second app, so keep shared helpers in their own file.
        manualChunks(id) {
          if (id.includes('/w3c-keyname/') || id.includes('commonjsHelpers')) return 'helpers';
        },
        entryFileNames: 'app.js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: (info) =>
          info.names.some((name) => name.endsWith('.css')) ? 'app.css' : '[name]-[hash][extname]',
      },
    },
  },
});
