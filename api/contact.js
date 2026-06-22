// Bell-Noise お問い合わせ送信API (Vercel Serverless Function)
// POST /api/contact  { name, email, subject, message, company(honeypot) }
//
// 必要な環境変数 (Vercel > Settings > Environment Variables):
//   RESEND_API_KEY  … Resend の API キー (必須)
//   CONTACT_TO      … 通知先メール (既定: kazuki@bell-noise.com)
//   CONTACT_FROM    … 送信元メール (既定: Bell-Noise <onboarding@resend.dev>)
//                     ※ 独自ドメインをResendで認証したら form@bell-noise.com 等に変更
//
// 拡張ポイント: 下の「// [拡張]」コメント箇所に、DB保存・CRM連携・Slack通知などを追加できます。

const TO = process.env.CONTACT_TO || "kazuki@bell-noise.com";
const FROM = process.env.CONTACT_FROM || "Bell-Noise <onboarding@resend.dev>";

function isEmail(v) {
  return typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function clean(v, max = 5000) {
  return String(v == null ? "" : v).trim().slice(0, max);
}
function escapeHtml(v) {
  return clean(v).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  // Vercel は application/json を自動パース。文字列で来た場合のフォールバックも用意。
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // ハニーポット: bot が company を埋めたら、成功を装って黙って破棄
  if (clean(body.company)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const subject = clean(body.subject, 200);
  const message = clean(body.message, 5000);

  if (!name || !isEmail(email) || !message) {
    return res.status(400).json({
      ok: false,
      error: "お名前・正しいメールアドレス・メッセージは必須です。",
    });
  }

  if (!process.env.RESEND_API_KEY) {
    return res.status(500).json({
      ok: false,
      error: "サーバー設定が未完了です (RESEND_API_KEY 未設定)。",
    });
  }

  const kind = subject || "（種類未指定）";
  const mailSubject = `【お問い合わせ】${kind} - ${name} 様`;
  const text =
    `お名前: ${name}\n` +
    `メール: ${email}\n` +
    `ご相談の種類: ${kind}\n` +
    `送信日時: ${new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}\n` +
    `--------------------------------\n` +
    `${message}\n`;
  const html =
    `<div style="font-family:sans-serif;line-height:1.7;color:#111">` +
    `<h2 style="margin:0 0 12px">Bell-Noise お問い合わせ</h2>` +
    `<table style="border-collapse:collapse">` +
    `<tr><td style="padding:4px 12px 4px 0;color:#666">お名前</td><td>${escapeHtml(name)}</td></tr>` +
    `<tr><td style="padding:4px 12px 4px 0;color:#666">メール</td><td>${escapeHtml(email)}</td></tr>` +
    `<tr><td style="padding:4px 12px 4px 0;color:#666">ご相談の種類</td><td>${escapeHtml(kind)}</td></tr>` +
    `</table>` +
    `<hr style="border:none;border-top:1px solid #ddd;margin:14px 0">` +
    `<div style="white-space:pre-wrap">${escapeHtml(message)}</div>` +
    `</div>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email, // 受信トレイから直接、相談者に返信できる
        subject: mailSubject,
        text,
        html,
      }),
    });

    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      console.error("Resend error:", r.status, detail);
      return res.status(502).json({
        ok: false,
        error: "メール送信に失敗しました。時間をおいて再度お試しください。",
      });
    }

    // [拡張] ここに将来の処理を追加できます:
    //   - データベース保存 (Vercel Postgres / Supabase など)
    //   - 顧客管理(CRM)へのレコード作成
    //   - Slack / LINE 通知
    //   - 自動返信メール (送信元と to を入れ替えてもう一通)

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("contact handler error:", err);
    return res.status(500).json({
      ok: false,
      error: "サーバーエラーが発生しました。",
    });
  }
}
