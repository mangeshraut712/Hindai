#!/usr/bin/env node

const { spawnSync } = require("node:child_process");
const { readdirSync, statSync } = require("node:fs");
const { join, resolve } = require("node:path");

function collectTests(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      collectTests(path, acc);
      continue;
    }
    if (name.endsWith(".test.ts") || name.endsWith(".test.tsx")) {
      acc.push(path);
    }
  }
  return acc;
}

// Shared component tests use mock.module on Node releases that gate it behind a flag.
// A runtime without that flag can still run the regular suites or native module mocks.
const mockFlag = "--experimental-test-module-mocks";
const mockArgs =
  spawnSync(process.execPath, [mockFlag, "--version"], { stdio: "ignore" }).status === 0
    ? [mockFlag]
    : [];

function run(files) {
  if (files.length === 0) {
    return 0;
  }
  const result = spawnSync(process.execPath, [...mockArgs, "--import", "tsx", "--test", ...files], {
    stdio: "inherit",
    env: { ...process.env, TSX_TSCONFIG_PATH: resolve("tsconfig.test.json") },
    shell: false,
  });
  return result.status === null ? 1 : result.status;
}

const files = collectTests("src");
if (files.length === 0) {
  console.error("No src/**/*.test.ts or src/**/*.test.tsx files found.");
  process.exit(1);
}

// Component tests install a DOM. Keep them in their own process so node tests
// that branch on `window` still see the server environment.
const tsFiles = files.filter((file) => file.endsWith(".test.ts"));
const tsxFiles = files.filter((file) => file.endsWith(".test.tsx"));
const tsStatus = run(tsFiles);
const tsxStatus = run(tsxFiles);
process.exit(tsStatus !== 0 ? tsStatus : tsxStatus);
