import { defineConfig } from '@playwright/test';

const port = 3100;
const baseURL = 'http://127.0.0.1:' + port;
const databasePath = '.data/e2e-dashboard-' + process.pid + '.db';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'line' : 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm start',
    url: baseURL + '/api/health',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(port),
      APP_URL: baseURL,
      DATABASE_PATH: databasePath,
      AUTO_SYNC_GITHUB: 'false',
      DASHBOARD_AUTH_TOKEN: '',
    },
  },
});
