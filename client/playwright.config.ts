import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  timeout: 60000,
  use: {
    baseURL: 'http://localhost',
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
  },
});
