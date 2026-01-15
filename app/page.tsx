import { headers } from "next/headers";

async function getPosts() {
  const h = await headers(); // ← ここが重要！！

  const host =
    h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const url = `${proto}://${host}/api/posts`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home() {
  const posts: any[] = await getPosts();

  return (
    <main className="p-8 space-y-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold">WP Posts (Local)</h1>
      <ul className="space-y-3">
        {Array.isArray(posts) && posts.length > 0 ? (
          posts.map((p) => (
            <li key={p.id} className="p-4 rounded-xl border">
              <div className="text-sm text-gray-500">#{p.id}</div>
              <div className="text-lg font-semibold">
                {p.title?.rendered || "(no title)"}
              </div>
              <div
                className="prose"
                dangerouslySetInnerHTML={{ __html: p.excerpt?.rendered || "" }}
              />
            </li>
          ))
        ) : (
          <p>投稿がありません。</p>
        )}
      </ul>
    </main>
  );
}
