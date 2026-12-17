# まいまい不動産 サイト（仮）

Cloudflare Workers（静的アセット）で公開する不動産売買サイトです。ビルド不要の静的HTMLと、フォーム受付用の Worker で構成しています。

## ファイル構成

| ファイル | 内容 |
|---|---|
| public/index.html | トップページ |
| public/properties.html | 物件一覧（種別・価格で絞り込み） |
| public/property.html | 物件詳細（`?id=物件ID`） |
| public/assessment.html | 無料売却査定フォーム |
| public/yield.html | 利回り計算シミュレーション（`?price=万円` で価格を初期入力） |
| public/flow.html | 売買の流れ・FAQ |
| public/company.html | 会社概要 |
| public/contact.html | お問い合わせフォーム |
| public/assets/layout.js | **会社名・電話・住所・免許番号**（ここを書き換えると全ページに反映） |
| public/assets/properties.js | **物件データ**（物件の追加・変更はここ） |
| public/assets/style.css | デザイン |
| src/index.js | フォーム送信の受付（`/api/inquiry`） |
| wrangler.jsonc | Cloudflare の設定（name はプロジェクト名と一致させる） |

## 動作確認（Playwright）

`tests/` フォルダで実行します（公開中のサイトに対してテスト）。

```
cd tests
npm install            # 初回のみ
npx playwright install chromium   # 初回のみ
npm test               # 全ページ・絞り込み・利回り計算・フォームのテスト（PC/スマホ）
npm run shots          # 全ページのスクリーンショットを tests/screenshots/ に保存
npm run report         # 結果をブラウザで表示
```

## Cloudflare の設定（GitHub連携）

Workers & Pages → Create application → From Git repository → GitHub → このリポジトリ

- Project name：`reanken03`（wrangler.jsonc の name と同じ）
- Build command：空欄
- Deploy command：`npx wrangler deploy`

以後 GitHub の main に push するたびに自動で更新されます。

## フォーム内容の保存（任意）

1. Cloudflare ダッシュボード → ストレージとデータベース → KV → 名前空間を作成（例：`inquiries`）
2. 表示された名前空間IDを wrangler.jsonc に追記して push する（管理画面で追加したバインディングは次のデプロイで消えるため、設定ファイル側に書く）
   ```jsonc
   "kv_namespaces": [{ "binding": "INQUIRIES", "id": "ここに名前空間ID" }]
   ```

※ メール通知が必要な場合は別途設定が必要です。
