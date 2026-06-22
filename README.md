# Bell-Noise 公式サイト

映像制作・AIシステム開発／企業導入サポート・オーダースーツ販売を手がける個人事業「Bell-Noise」の公式サイト（1ページ・静的HTML）。

## 構成

```
bell-noise-site/
├─ index.html      … サイト本体（HTML/CSS/JS すべて1ファイルに内包）
├─ vercel.json     … Vercel 設定（任意）
├─ .gitignore
└─ README.md
```

特別なビルドは不要です。`index.html` をブラウザで開けばそのまま表示できます。

---

## GitHub → Vercel で公開する手順

### 1. GitHub リポジトリを作る
1. https://github.com/new を開く
2. Repository name に `bell-noise-site` と入力（Public / Private どちらでも可）
3. 「Create repository」をクリック

### 2. このフォルダを GitHub に上げる（ターミナル）
このフォルダの中で、以下を順に実行します（`YOUR_NAME` は自分の GitHub ユーザー名に置き換え）。

```bash
git init
git add .
git commit -m "Initial commit: Bell-Noise site"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/bell-noise-site.git
git push -u origin main
```

> GitHub Desktop アプリを使う場合は、このフォルダを「Add Existing Repository」で追加 →「Publish repository」でも同じことができます。

### 3. Vercel で公開する
1. https://vercel.com/new を開く（初回は GitHub アカウントでログイン）
2. 先ほどの `bell-noise-site` リポジトリを「Import」
3. Framework Preset は「Other」、設定はそのままで「Deploy」
4. 1〜2分で `https://bell-noise-site.vercel.app` のような URL が発行されます

以降は GitHub に push するたび、Vercel が自動で再デプロイします。

---

## お問い合わせフォーム（Web送信／Resend）

フォームは `api/contact.js`（Vercel サーバーレス関数）が受け取り、Resend 経由で
`kazuki@bell-noise.com` に通知メールを送ります。動かすには以下の設定が必要です。

### 1. Resend に登録して API キーを取得
1. https://resend.com にアクセスして登録（GitHub アカウントで可）
2. ダッシュボード → 「API Keys」→ 「Create API Key」でキーを作成し、控える
   （`re_xxxxxxxx` の形。**この値は秘密**。第三者に共有しない）

### 2.（推奨）独自ドメインを Resend で認証
- ダッシュボード → 「Domains」→ 「Add Domain」で `bell-noise.com` を追加
- 表示される DNS レコード（SPF/DKIM 等）を **エックスサーバーの DNS設定** に追加
- 認証が完了すると、送信元を `form@bell-noise.com` などに設定できます
- ※ 認証前でも、テスト用の送信元 `onboarding@resend.dev` から
  「自分の Resend 登録メール宛」に送る範囲では動作確認できます

### 3. Vercel に環境変数を設定
Vercel プロジェクト → Settings → Environment Variables に追加（値の入力はご自身で）:

| 変数名 | 値 | 必須 |
|---|---|---|
| `RESEND_API_KEY` | Resend の API キー（`re_…`） | ✅ |
| `CONTACT_TO` | 通知先。既定 `kazuki@bell-noise.com` | 任意 |
| `CONTACT_FROM` | 送信元。例 `Bell-Noise <form@bell-noise.com>`（ドメイン認証後） | 任意 |

設定後、再デプロイ（または次の push）で反映されます。

### 拡張のヒント
`api/contact.js` 内の `// [拡張]` コメント箇所に、データベース保存（Vercel Postgres /
Supabase）、顧客管理（CRM）連携、Slack/LINE 通知、自動返信メールなどを追加できます。

## カスタマイズのヒント
- 色味：`index.html` 上部の `:root` 内 `--accent`（メインのアクセント色）を変えると全体の印象が変わります。
- 事業内容の文言：`<section id="services">` 内の各カードを編集。
- 連絡先：表示メールは `kazuki@bell-noise.com`。変更する場合は `index.html` と `api/contact.js` の該当箇所を置換。

## 独自ドメインを使いたい場合
Vercel のプロジェクト → Settings → Domains から `bell-noise.com` を追加します。
現在ドメインのDNSはエックスサーバー管理なので、Vercel が指定する DNS レコード
（A または CNAME）をエックスサーバー側に設定します。メール（MX）はそのままで影響しません。
