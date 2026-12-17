# まいまい不動産 サイト（仮）

Cloudflare Pages で公開する不動産売買サイトです。ビルド不要の静的HTMLと、フォーム受付用の Pages Functions で構成しています。

## ファイル構成

| ファイル | 内容 |
|---|---|
| index.html | トップページ |
| properties.html | 物件一覧（種別・価格で絞り込み） |
| property.html | 物件詳細（`?id=物件ID`） |
| assessment.html | 無料売却査定フォーム |
| flow.html | 売買の流れ・FAQ |
| company.html | 会社概要 |
| contact.html | お問い合わせフォーム |
| assets/layout.js | **会社名・電話・住所・免許番号**（ここを書き換えると全ページに反映） |
| assets/properties.js | **物件データ**（物件の追加・変更はここ） |
| assets/style.css | デザイン |
| functions/api/inquiry.js | フォーム送信の受付（Cloudflare Pages Functions） |

## Cloudflare Pages の設定（GitHub連携）

1. このフォルダを GitHub リポジトリに push する
2. Cloudflare ダッシュボード → Workers & Pages → 作成 → Pages → 「Git に接続」
3. リポジトリを選び、ビルド設定は以下にする
   - フレームワーク プリセット：なし
   - ビルドコマンド：（空欄）
   - ビルド出力ディレクトリ：`/`
4. 保存してデプロイ。以後 GitHub に push するたびに自動で更新されます

## フォーム内容の保存（任意）

1. Cloudflare ダッシュボード → ストレージとデータベース → KV → 名前空間を作成（例：`inquiries`）
2. Pages プロジェクト → 設定 → バインディング → KV名前空間を追加、変数名 `INQUIRIES`
3. 再デプロイすると、送信内容がKVに保存されます

※ メール通知が必要な場合は別途設定が必要です。
