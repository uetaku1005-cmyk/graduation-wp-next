// lib/wp.ts
export const wpBase = process.env.WP_BASE!;
const wpApi = `${wpBase}/wp-json/wp/v2`;

function basicAuthHeader() {
  const u = process.env.WP_USER!;
  const p = process.env.WP_APP_PASS!;
  const token = Buffer.from(`${u}:${p}`).toString("base64");
  return { Authorization: `Basic ${token}` };
}

export async function wpCreatePost(input: { title: string; content: string; status?: "draft"|"publish" }) {
  const res = await fetch(`${wpApi}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...basicAuthHeader() },
    body: JSON.stringify({
      title: input.title,
      content: input.content,
      status: input.status ?? "draft",
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
