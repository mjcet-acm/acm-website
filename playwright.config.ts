import { defineConfig, devices } from '@playwright/test'

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import 'dotenv/config'

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  // The dev server compiles the admin UI on first request, which can take over a minute.
  timeout: 120_000,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chromium',
        // Lets a developer on an OS Playwright cannot download browsers for point at a local Chrome.
        launchOptions: process.env.PW_CHROMIUM_PATH
          ? { executablePath: process.env.PW_CHROMIUM_PATH }
          : {},
      },
    },
  ],
  webServer: {
    // CI points this at the production build; locally it defaults to the dev server.
    // 'pnpm test:e2e' puts --import=tsx/esm in NODE_OPTIONS for the test runner; a production
    // server that inherits it never starts listening, so clear it for the server process only.
    command: process.env.PW_SERVER_COMMAND
      ? `env -u NODE_OPTIONS ${process.env.PW_SERVER_COMMAND}`
      : 'pnpm dev',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    url: 'http://localhost:3000',
  },
})
