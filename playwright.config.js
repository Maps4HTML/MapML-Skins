// One Playwright project per skin: every folder under skins/ is a skin, its
// name is the folder's name, and its specs are the *.test.js files in it.
// Run one skin with `npx playwright test --project=<name>`.
import { defineConfig } from '@playwright/test';
import { readdirSync } from 'node:fs';

const PORT = Number(process.env.PORT) || 30200;

const skins = readdirSync(new URL('./skins/', import.meta.url), {
  withFileTypes: true
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

export default defineConfig({
  timeout: 30000,
  testMatch: /.*\.test\.js$/,
  reporter: 'list',
  projects: skins.map((name) => ({
    name,
    testDir: `./skins/${name}`,
    // Pages are skins/<name>/*.html, so a spec can goto('index.html').
    use: { baseURL: `http://localhost:${PORT}/skins/${name}/` }
  })),
  webServer: {
    command: 'node scripts/serve.mjs',
    // Wait for the server's own line rather than probing the port (see
    // mapml-test's playwright.config.js: the probe can hang ~2 minutes on a
    // host whose firewall drops loopback SYNs to closed ports).
    wait: { stdout: /^Serving / },
    env: { PORT: String(PORT) },
    stdout: 'ignore',
    stderr: 'pipe',
    timeout: 10_000
  },
  use: {
    headless: true,
    browserName: 'chromium'
  }
});
