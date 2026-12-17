// 全ページのスクリーンショットを tests/screenshots/ に保存する（見た目の確認用）
const { test } = require("@playwright/test");

const PAGES = ["/", "/properties", "/property?id=r001", "/yield", "/sekisan?id=r001","/assessment", "/flow", "/company", "/contact"];

for (const path of PAGES) {
  test(`スクリーンショット ${path}`, async ({ page }, info) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const name = (path === "/" ? "top" : path.replace(/[\/?=]/g, "_").replace(/^_/, "")) + `-${info.project.name}.png`;
    await page.screenshot({ path: `screenshots/${name}`, fullPage: true });
  });
}
