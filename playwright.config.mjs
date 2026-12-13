import { defineConfig } from '@playwright/test';

const localUrl = 'http://127.0.0.1:4173';
const baseURL = process.env.PORTFOLIO_TEST_URL || localUrl;

export default defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? 'github' : 'list',
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      executablePath: process.env.PORTFOLIO_CHROME_PATH,
    },
  },
  projects: [
    {
      name: 'phone',
      testMatch: 'portfolio.spec.mjs',
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      },
    },
    {
      name: 'tablet portrait',
      testMatch: 'portfolio.spec.mjs',
      use: {
        viewport: { width: 768, height: 1024 },
        deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      },
    },
    {
      name: 'desktop',
      testMatch: 'portfolio.spec.mjs',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'throttled phone',
      testMatch: 'mobile-performance.spec.mjs',
      workers: 1,
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      },
    },
  ],
  webServer: process.env.PORTFOLIO_TEST_URL ? undefined : {
    command: 'node preview-server.cjs',
    url: localUrl,
    env: { PORTFOLIO_PREVIEW_PORT: '4173' },
  },
});
