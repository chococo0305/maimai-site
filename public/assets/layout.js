// 共通ヘッダー・フッター。会社名などはここを書き換えると全ページに反映されます。
const COMPANY = {
  name: "まいまい不動産",
  sub: "MAIMAI REAL ESTATE",
  tel: "03-0000-0000",
  hours: "10:00〜18:00（水曜定休）",
  address: "〒000-0000 東京都〇〇区〇〇1-2-3 〇〇ビル2F",
  license: "東京都知事（1）第00000号"
};

(function () {
  // Cloudflare では /properties.html が /properties になるため .html の有無を吸収する
  let page = location.pathname.split("/").pop() || "index";
  if (!page.endsWith(".html")) page += ".html";
  const links = [
    ["index.html", "トップ"],
    ["properties.html", "物件を探す"],
    ["yield.html", "利回り計算"],
    ["sekisan.html", "積算評価"],
    ["flow.html", "売買の流れ・FAQ"],
    ["company.html", "会社概要"],
    ["contact.html", "お問い合わせ"]
  ];
  const nav = links.map(([href, label]) =>
    `<a href="${href}"${page === href || (href === "properties.html" && page === "property.html") ? ' class="active"' : ""}>${label}</a>`
  ).join("");

  document.getElementById("site-header").outerHTML = `
  <header class="site-header">
    <div class="container">
      <a class="logo" href="index.html">${COMPANY.name}<small>${COMPANY.sub}</small></a>
      <button class="menu-toggle" aria-label="メニュー" onclick="document.querySelector('.nav').classList.toggle('open')">☰</button>
      <nav class="nav">${nav}<a class="btn btn-accent" href="assessment.html">無料売却査定</a></nav>
    </div>
  </header>`;

  document.getElementById("site-footer").outerHTML = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <strong style="color:#fff;font-size:1.1rem">${COMPANY.name}</strong><br>
          ${COMPANY.address}<br>
          TEL ${COMPANY.tel}（${COMPANY.hours}）<br>
          宅地建物取引業免許 ${COMPANY.license}
        </div>
        <div class="footer-links">
          ${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}
          <a href="assessment.html">無料売却査定</a>
        </div>
      </div>
      <div class="copy">© ${new Date().getFullYear()} ${COMPANY.name}</div>
    </div>
  </footer>`;
})();

// フォーム送信（/api/inquiry へ送信）
function bindForm(formId, kind) {
  const form = document.getElementById(formId);
  if (!form) return;
  const msg = form.querySelector(".form-msg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form-msg";
    const data = Object.fromEntries(new FormData(form).entries());
    data.kind = kind;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "送信に失敗しました");
      msg.textContent = "送信しました。担当者より2営業日以内にご連絡いたします。";
      msg.className = "form-msg ok";
      form.reset();
    } catch (err) {
      msg.textContent = err.message + "　お手数ですがお電話（" + COMPANY.tel + "）でもお問い合わせいただけます。";
      msg.className = "form-msg err";
    } finally {
      btn.disabled = false;
    }
  });
}
