import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests', workers: 1,
  use: { baseURL: process.env.BROWSER_BASE_URL || 'http://127.0.0.1:3110', channel: process.env.BROWSER_CHANNEL || 'chromium',
    viewport: { width: 1280, height: 850 } }
});
