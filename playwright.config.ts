import { defineConfig } from '@playwright/test';
import fs from 'fs';

const PORT = Number(process.env.PORT || 3106);
const systemChrome = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${PORT}`,
    headless: true,
    ...(process.env.CI || !systemChrome ? {} : { launchOptions: { executablePath: systemChrome } }),
  },
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
