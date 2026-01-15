"use client";
import { useState } from "react";

export default function AiPostPage() {
  // ← ここが不足していた
  const [prompt, setPrompt] = useState("大学の行事紹介の導入文を日本語で120字程度で");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await fetch("/api/ai-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          title: "AI生成記事（デモ）", // 全角カギ括弧OK
          status: "draft",
        }),
      });

      // 500でもJSONを読む
      let j: any;
      try {
        j = await r.json();
      } catch {
        j = { ok: false, error: "JSON parse error" };
      }
      setResult(j);
    } catch (e: any) {
      setResult({ ok: false, error: String(e?.message || e) });
    } finally {
      setBusy(false); // ← 必ず解除
    }
  };

  return (
    <main style={{ padding: 24 }}>
      <h1>AI → WP 自動投稿（最小デモ）</h1>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        style={{ width: "100%" }}
      />
      <div style={{ marginTop: 8 }}>
        <button onClick={run} disabled={busy}>
          {busy ? "投稿中…" : "生成してWPに下書き"}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: 16 }}>
          <h3>結果</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(result, null, 2)}
          </pre>
          {result?.post?.link && (
            <p>
              <a href={result.post.link} target="_blank">
                WP下書きを開く
              </a>
            </p>
          )}
          {result?.preview && (
            <div
              style={{ background: "#fafafa", padding: 8 }}
              dangerouslySetInnerHTML={{ __html: result.preview }}
            />
          )}
        </div>
      )}
    </main>
  );
}
