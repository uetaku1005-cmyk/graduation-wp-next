// app/api/ai-post/route.ts
import { NextRequest } from "next/server";
import { wpCreatePost } from "@/lib/wp";

// 127.0.0.1 へアクセスするため Node ランタイムを明示
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // --- 受け取りを頑丈に ---
  let payload: any = {};
  try {
    payload = await req.json();
  } catch {
    const text = await req.text();
    try {
      payload = JSON.parse(text);
    } catch {
      return Response.json(
        { ok: false, where: "client", error: "Invalid JSON body", received: text.slice(0, 80) },
        { status: 400 }
      );
    }
  }

  const {
    prompt,
    title = "AI生成記事（デモ）",
    status = "draft",
    model = "llama3", // ← いま入っているモデル名に合わせる
  } = payload;

  const ollamaBase = process.env.OLLAMA_BASE || "http://127.0.0.1:11434";

  // --- 1) Ollama 生成 ---
  try {
    const gen = await fetch(`${ollamaBase}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt: String(prompt || "自己紹介を日本語で100〜150字"),
        stream: false,
        options: { temperature: 0.7 },
      }),
      // Node ランタイムなのでタイムアウトは OS/代理に任せる（必要なら AbortController を追加）
    });

    if (!gen.ok) {
      const errText = await gen.text();
      return Response.json({ ok: false, where: "ollama", error: errText }, { status: 500 });
    }

    const data = await gen.json(); // { response: string }
    const html = `<p>${(data.response || "").trim().replace(/\n/g, "<br/>")}</p>`;

    // --- 2) WordPress へ下書き作成 ---
    const created = await wpCreatePost({ title, content: html, status });
    return Response.json({
      ok: true,
      post: { id: created.id, link: created.link },
      preview: html,
    });
  } catch (e: any) {
    // fetch 自体が失敗した場合（接続不可など）
    return Response.json(
      { ok: false, where: "server", error: String(e?.message || e) },
      { status: 500 }
    );
  }
}
