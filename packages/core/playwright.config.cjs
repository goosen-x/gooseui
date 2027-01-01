const { defineConfig } = require("@playwright/test")
const { existsSync } = require("node:fs")

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const executablePath = process.env.CHROME_PATH || (existsSync(chrome) ? chrome : undefined)
const url = "http://127.0.0.1:3340"
module.exports = defineConfig({
  testMatch: "**/defaults.pw.cjs",
  reporter: "list",
  outputDir: require("node:path").resolve("test-results/gooseui"),
  use: {
    baseURL: process.env.E2E_BASE_URL || url,
    launchOptions: { executablePath },
  },
  projects: [
    { name: "phone", use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    cwd: process.cwd(),
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3340",
    url,
    timeout: 60000,
  },
})
