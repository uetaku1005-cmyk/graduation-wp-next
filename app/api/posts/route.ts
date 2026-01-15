// WordPress REST API ←→ Next.js の中継（GET:取得 / POST:作成）

export async function GET() {
  const base = process.env.WP_BASE!;
  const user = process.env.WP_USER!;
  const pass = process.env.WP_APP_PASS!;

  const res = await fetch(`${base}/wp-json/wp/v2/posts`, {
    headers: {
      Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
      Accept: "application/json",
    },
    cache: "no-store",
    redirect: "follow",
  });

  if (!res.ok) {
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const data = await res.json();
  return new Response(JSON.stringify(data, null, 2), {
    headers: { "content-type": "application/json" },
  });
}

export async function POST(req: Request) {
  const base = process.env.WP_BASE!;
  const user = process.env.WP_USER!;
  const pass = process.env.WP_APP_PASS!;
  const body = await req.json().catch(() => ({}));

  const payload = {
    title: body.title ?? "Untitled",
    content: body.content ?? "",
    status: body.status ?? "publish", // draft でもOK
  };

  const res = await fetch(`${base}/wp-json/wp/v2/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  // そのまま透過返却（成功でも失敗でもWPの応答を返す）
  const text = await res.text();
  try {
    return new Response(JSON.stringify(JSON.parse(text), null, 2), {
      status: res.status,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return new Response(text, {
      status: res.status,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}
