import { defineConfig, devices } from '@playwright/test';

const PORT = 6007;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  // Screenshots are not committed: CI (.github/workflows/visual.yml) shoots base and PR in one job and compares.
  // Local runs compare against your own earlier local run, kept per OS because font rasterisation differs.
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}',
  expect: {
    // threshold: per-pixel colour tolerance (default 0.2 hides one-step token changes such as grey-20 → grey-30).
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.001,
      threshold: 0.05,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      // Accessibility results do not depend on the device; scan once on desktop.
      testIgnore: /accessibility\.spec\.ts/,
    },
  ],
  webServer: {
    command: `npx http-server dist -p ${PORT} -s -c-1 -a 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/index.json`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
