// サイト全体の動作確認
const { test, expect } = require("@playwright/test");

const PAGES = [
  ["/", "まいまい不動産"],
  ["/properties", "物件を探す"],
  ["/yield", "利回り計算"],
  ["/sekisan", "積算評価"],
  ["/assessment", "無料売却査定"],
  ["/flow", "売買の流れ"],
  ["/company", "会社概要"],
  ["/contact", "お問い合わせ"]
];

test.describe("各ページが表示される", () => {
  for (const [path, title] of PAGES) {
    test(path, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res.status()).toBe(200);
      await expect(page).toHaveTitle(new RegExp(title));
      await expect(page.locator(".site-header")).toBeVisible();
      await expect(page.locator(".site-footer")).toBeVisible();
      expect(errors, "JavaScriptエラー").toEqual([]);
    });
  }
});

test("会社概要に代表者名が出る", async ({ page }) => {
  await page.goto("/company");
  await expect(page.locator("#info")).toContainText("代表取締役　マイマイ");
});

test("トップに新着物件が3件出る", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#new-list .card")).toHaveCount(3);
});

test.describe("物件一覧", () => {
  test("種別で絞り込める", async ({ page }) => {
    await page.goto("/properties");
    await page.selectOption("#f-type", "収益物件");
    await expect(page.locator("#count")).toHaveText("該当物件：3件");
    await expect(page.locator("#list .card .yield-badge")).toHaveCount(3);
  });

  test("利回りが高い順に並ぶ", async ({ page }) => {
    await page.goto("/properties");
    await page.selectOption("#f-sort", "yield");
    await expect(page.locator("#list .card").first()).toContainText("表面利回り 8.51%");
  });

  test("カードから詳細ページへ移動できる", async ({ page }) => {
    await page.goto("/properties");
    await page.locator("#list .card").first().click();
    await expect(page).toHaveURL(/property\?id=/);
    await expect(page.locator(".spec")).toBeVisible();
  });
});

test.describe("収益物件 → 利回り計算", () => {
  test("詳細に利回りが表示され、計算ページへ家賃が引き継がれる", async ({ page }) => {
    await page.goto("/property?id=r001");
    await expect(page.locator(".spec")).toContainText("表面利回り");
    await expect(page.locator(".spec")).toContainText("満室（8/8戸）");
    await page.getByRole("link", { name: "この物件で利回りを計算" }).click();
    await expect(page).toHaveURL(/yield/);
    await expect(page.locator("input[name=price]")).toHaveValue("6800");
    await expect(page.locator("input[name=rent]")).toHaveValue("46.4");
    await expect(page.locator("#r-gross")).toHaveText("8.19%");
    await expect(page.locator("#r-net")).toHaveText("6.56%");
  });

  test("入力を変えると再計算される", async ({ page }) => {
    await page.goto("/yield");
    await page.fill("input[name=price]", "2000");
    await page.fill("input[name=rent]", "20");
    await expect(page.locator("#r-gross")).toHaveText("12.00%");
    await page.fill("input[name=loan]", "0");
    await expect(page.locator("#r-debt")).toHaveText("0万円");
  });
});

test.describe("積算評価", () => {
  test("一棟アパート: 物件データから自動入力され、積算と割合が出る", async ({ page }) => {
    await page.goto("/property?id=r001");
    await page.getByRole("link", { name: "積算評価・土地建物割合を見る" }).click();
    await expect(page).toHaveURL(/sekisan\?id=r001/);
    await expect(page.locator("input[name=rosenka]")).toHaveValue("210");
    await expect(page.locator("input[name=land]")).toHaveValue("198.3");
    await expect(page.locator("#structure")).toHaveValue("0"); // 木造
    // 土地 210千円×198.3㎡ = 4164.3万円
    await expect(page.locator("#r-land")).toHaveText("4,164万円");
    await expect(page.locator("#r-land-pct")).not.toHaveText("0.0%");
  });

  test("手入力で計算できる（木造・新築・路線価100千円）", async ({ page }) => {
    await page.goto("/sekisan");
    await page.fill("input[name=rosenka]", "100");
    await page.fill("input[name=land]", "100");
    await page.fill("input[name=share]", "100");
    await page.fill("input[name=adj]", "100");
    await page.fill("input[name=floor]", "100");
    await page.fill("input[name=age]", "0");
    await page.fill("input[name=price]", "3000");
    // 土地 1000万、建物 15万×100㎡ = 1500万 → 合計2500万、土地40%
    await expect(page.locator("#r-total")).toHaveText("2,500万円");
    await expect(page.locator("#r-land-pct")).toHaveText("40.0%");
    await expect(page.locator("#r-cover")).toHaveText("83%");
  });

  test("区分マンションは敷地権割合で土地を計算する", async ({ page }) => {
    await page.goto("/sekisan?id=r002");
    // 480千円 × 520㎡ × 1.05% = 262万円
    await expect(page.locator("#r-land")).toHaveText("262万円");
    await expect(page.locator("#structure")).toHaveValue("4"); // RC
  });

  test("公示地価から路線価を推計できる", async ({ page }) => {
    await page.goto("/sekisan");
    await page.fill("#koji", "300000");
    await page.click("#koji-btn");
    await expect(page.locator("input[name=rosenka]")).toHaveValue("240");
  });
});

test.describe("フォーム", () => {
  test("問い合わせ: 物件名が引き継がれ、送信成功メッセージが出る", async ({ page }) => {
    // 実際の受付には送らず、成功応答を返すように差し替える
    await page.route("**/api/inquiry", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' })
    );
    await page.goto("/property?id=m001");
    await page.getByRole("link", { name: "この物件について問い合わせる" }).click();
    await expect(page.locator("#property")).toHaveValue(/M001/);
    await page.fill("input[name=name]", "テスト 太郎");
    await page.fill("input[name=email]", "test@example.com");
    await page.fill("textarea[name=message]", "Playwrightのテストです");
    await page.check("input[name=agree]");
    await page.click("button[type=submit]");
    await expect(page.locator(".form-msg.ok")).toBeVisible();
  });

  test("受付API: 必須項目がないと400を返す", async ({ request }) => {
    const res = await request.post("/api/inquiry", { data: { name: "", email: "" } });
    expect(res.status()).toBe(400);
  });

  test("受付API: GETは受け付けない", async ({ request }) => {
    const res = await request.get("/api/inquiry");
    expect(res.status()).toBe(405);
  });
});
