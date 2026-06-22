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

## カスタマイズのヒント
- 色味：`index.html` 上部の `:root` 内 `--accent`（メインのアクセント色）を変えると全体の印象が変わります。
- 事業内容の文言：`<section id="services">` 内の各カードを編集。
- 連絡先：`kazuhana2014@gmail.com` を別アドレスにしたい場合は全体を置換。
- お問い合わせフォーム：現在は送信時にメールソフトが起動する方式です。Web上で受信したい場合は Formspree 等のフォームサービスの登録URLを `<form action="...">` に設定してください。

## 独自ドメインを使いたい場合
Vercel のプロジェクト → Settings → Domains から、取得済みドメインを追加できます。
