// Cloudflare Worker
// ・/api/inquiry への POST でお問い合わせ・査定依頼を受け付けます
// ・それ以外は public/ フォルダのページをそのまま返します
// Cloudflareの管理画面で KV名前空間 を作成し、変数名「INQUIRIES」でこのWorkerに
// バインドすると、送信内容がKVに保存されます（未設定の場合は受付のみ行いログに出力）。

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/inquiry") {
      if (request.method !== "POST") return json({ error: "Method Not Allowed" }, 405);
      return handleInquiry(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};

async function handleInquiry(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "送信内容を読み取れませんでした" }, 400);
  }

  const name = str(data.name), email = str(data.email);
  if (!name || !email) return json({ error: "お名前とメールアドレスは必須です" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "メールアドレスの形式が正しくありません" }, 400);
  if (data.agree !== "yes") return json({ error: "個人情報の取り扱いへの同意が必要です" }, 400);

  const record = {};
  for (const [k, v] of Object.entries(data)) record[k] = str(v).slice(0, 2000);
  record.receivedAt = new Date().toISOString();

  const key = `${record.receivedAt}_${crypto.randomUUID()}`;
  if (env.INQUIRIES) {
    await env.INQUIRIES.put(key, JSON.stringify(record));
  } else {
    console.log("inquiry (KV未設定)", JSON.stringify(record));
  }
  return json({ ok: true });
}

function str(v) { return typeof v === "string" ? v.trim() : ""; }
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
}
