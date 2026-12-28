import { defineConfig } from "@playwright/test";

const port = process.env.HINDAI_E2E_PORT || "3112";
const baseURL = `http://127.0.0.1:${port}/Hindai/`;

export default defineConfig({
  testDir: "./tests/pages",
  use: { baseURL, serviceWorkers: "block" },
  webServer: { command: "node scripts/serve-e2e-export.js", url: baseURL },
});
