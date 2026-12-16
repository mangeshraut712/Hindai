import type { E2EConfig } from "e2e";
import { web } from "@e2e-dev/web";

// Tests have no agent steps: no model credentials or API calls are required.
const port = process.env.HINDAI_E2E_PORT || "3112";
const staticExport = process.env.HINDAI_E2E_STATIC === "1";
const url = process.env.HINDAI_E2E_URL || `http://127.0.0.1:${port}`;
export default {
  projectId: "hind-ai",
  tests: "tests/flows/**/*.e2e.ts",
  workers: 1,
  timeout: 180000,
  assertionTimeout: 60000,
  trace: "retain-on-failure",
  reporters: ["list", "markdown"],
  targets: [
    {
      name: "chromium",
      engine: web({ browser: "chromium", viewport: { width: 1440, height: 900 } }),
      app: {
        url,
        ...(process.env.HINDAI_E2E_URL
          ? {}
          : {
              command: {
                executable: staticExport ? "node" : "npm",
                args: staticExport
                  ? ["scripts/serve-e2e-export.js"]
                  : ["run", "dev", "--", "-p", port],
                env: { HINDAI_E2E_PORT: port },
                log: ".e2e/server.log",
              },
            }),
      },
    },
  ],
} satisfies E2EConfig;
