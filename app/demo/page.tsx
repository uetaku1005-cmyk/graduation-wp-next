"use client";

import { useState } from "react";

type ApiResult = {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    id?: number;
    status?: string;
    link?: string;
    title?: { rendered?: string; raw?: string };
  };
};

export default function DemoPage() {
  const [title, setTitle] = useState("卒研デモ：REST API投稿");
  const [content, setContent] = useState(
    "Next.js から WordPress に下書きを自動作成しました。"
  );
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);

  const postToWp = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/wp-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      const data = (await res.json()) as ApiResult;
      // API側で status を返しているけど、万一なければここで補完
      if (!data.status) data.status = res.status;

      setResult(data);
    } catch (e: any) {
      setResult({
        success: false,
        message: e?.message ?? "Network error",
      });
    } finally {
      setLoading(false);
    }
  };

  const ok = !!result?.success;
  const postId = result?.data?.id;
  const wpLink = result?.data?.link;
  const wpStatus = result?.data?.status;

  return (
    <main
      style={{
        maxWidth: 860,
        margin: "40px auto",
        padding: 16,
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>
        WordPress 下書き自動投稿デモ
      </h1>
      <p style={{ marginTop: 8, opacity: 0.85 }}>
        ボタン1つで WordPress に「下書き投稿」を作成します（REST API + Basic認証）。
      </p>

      <div style={{ marginTop: 22 }}>
        <label style={{ display: "block", fontWeight: 700 }}>タイトル</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例）卒研デモ：REST API投稿"
          style={{
            width: "100%",
            padding: 10,
            marginTop: 8,
            border: "1px solid #ccc",
            borderRadius: 10,
            outline: "none",
          }}
        />
      </div>

      <div style={{ marginTop: 14 }}>
        <label style={{ display: "block", fontWeight: 700 }}>本文</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="本文を入力"
          rows={7}
          style={{
            width: "100%",
            padding: 10,
            marginTop: 8,
            border: "1px solid #ccc",
            borderRadius: 10,
            outline: "none",
          }}
        />
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button
          onClick={postToWp}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: "1px solid #333",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 700,
          }}
        >
          {loading ? "投稿中..." : "WordPressに下書きを作成"}
        </button>

        <button
          type="button"
          onClick={() => {
            setTitle("卒研デモ：REST API投稿");
            setContent("Next.js から WordPress に下書きを自動作成しました。");
            setResult(null);
          }}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: "1px solid #999",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 700,
            opacity: 0.9,
          }}
        >
          リセット
        </button>
      </div>

      {result && (
        <div
          style={{
            marginTop: 18,
            padding: 14,
            border: "1px solid #ddd",
            borderRadius: 12,
          }}
        >
          <div style={{ fontWeight: 900 }}>
            結果：{ok ? "✅ 成功" : "❌ 失敗"}（HTTP {result.status ?? "?"}）
          </div>

          {ok && (
            <div style={{ marginTop: 10, lineHeight: 1.7 }}>
              {postId != null && (
                <div>
                  投稿ID：<b>{postId}</b>
                </div>
              )}
              {wpStatus && (
                <div>
                  status：<b>{wpStatus}</b>
                </div>
              )}
              {wpLink && (
                <div>
                  Link：
                  <a
                    href={wpLink}
                    target="_blank"
                    rel="noreferrer"
                    style={{ marginLeft: 6 }}
                  >
                    {wpLink}
                  </a>
                </div>
              )}

              <div style={{ marginTop: 10, opacity: 0.85 }}>
                ※ 発表ではこのあと WordPress管理画面（投稿一覧）を更新して、
                下書きが増えた証拠を見せると強いです。
              </div>
            </div>
          )}

          {!ok && (
            <div style={{ marginTop: 10, opacity: 0.9 }}>
              {result.message ? (
                <div>エラー：{result.message}</div>
              ) : (
                <div>エラー：WordPress 側のレスポンスを確認してください。</div>
              )}
              <details style={{ marginTop: 10 }}>
                <summary style={{ cursor: "pointer" }}>詳細（JSON）</summary>
                <pre style={{ whiteSpace: "pre-wrap", marginTop: 10 }}>
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </div>
      )}

      <hr style={{ margin: "26px 0" }} />

      <div style={{ opacity: 0.85, lineHeight: 1.7 }}>
        <div style={{ fontWeight: 800 }}>明日の見せ方（30秒）</div>
        <ol style={{ marginTop: 8, paddingLeft: 18 }}>
          <li>この画面で「WordPressに下書きを作成」を押す</li>
          <li>成功（投稿ID / status / link）を確認</li>
          <li>
            WordPress管理画面（投稿一覧）を更新して、下書きが増えたのを見せる
          </li>
        </ol>
      </div>
    </main>
  );
}
