// Playwright 設定
// 既定では公開中のサイトをテストします。別のURLを試すときは BASE_URL を指定してください。
//   例) $env:BASE_URL="https://xxxx.workers.dev"; npm test
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./specs",
  timeout: 30_000,
  retries: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.BASE_URL || "https://reanken03.masuyama-7c9.workers.dev",
    locale: "ja-JP",
    screenshot: "only-on-failure"
  },
  projects: [
    { name: "PC", use: { viewport: { width: 1280, height: 800 } } },
    { name: "スマホ", use: { ...devices["Pixel 7"] } }
  ]
});
