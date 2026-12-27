import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: process.env.DIARY_BENCH ? '**/bench.ts' : '**/*.spec.ts',
  workers: 1,
  timeout: 45000,
  use: {
    baseURL: 'http://127.0.0.1:18746',
    channel: process.env.DIARY_BROWSER || 'chrome',
    viewport: { width: 1400, height: 980 },
  },
  webServer: {
    command: 'node tests/server.mjs',
    url: 'http://127.0.0.1:18746',
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
});
