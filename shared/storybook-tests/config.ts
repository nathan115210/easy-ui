import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const platformDir = process.cwd();

/** Runs the shared specs against the Storybook built in the platform folder the command is started from. */
export const storybookConfig = (port: number) =>
  defineConfig({
    testDir: here,
    outputDir: `${platformDir}/test-results`,
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI
      ? [['github'], ['html', { open: 'never', outputFolder: `${platformDir}/playwright-report` }]]
      : [['list']],
    // Screenshots are not committed: CI (.github/workflows/visual.yml) shoots base and PR in one job and compares.
    // Local runs compare against your own earlier local run, kept per OS because font rasterisation differs.
    snapshotPathTemplate: `${platformDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}`,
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
      baseURL: `http://127.0.0.1:${port}`,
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
      command: `npx http-server ${platformDir}/storybook-static -p ${port} -s -c3600 -a 127.0.0.1`,
      cwd: here,
      url: `http://127.0.0.1:${port}/index.json`,
      // Never reuse: the port could belong to another worktree's Storybook, and its results would be wrong.
      reuseExistingServer: false,
      timeout: 60_000,
    },
  });
