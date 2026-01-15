import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { title, content } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: "title と content は必須です" },
        { status: 400 }
      );
    }

    const apiBase = process.env.WORDPRESS_API_URL; // 例: http://127.0.0.1/wp-local/wp-json/wp/v2
    const username = process.env.WORDPRESS_USERNAME;
    const appPassword = process.env.WORDPRESS_APP_PASSWORD;

    if (!apiBase || !username || !appPassword) {
      return NextResponse.json(
        { success: false, message: "環境変数が不足しています（WORDPRESS_*）" },
        { status: 500 }
      );
    }

    const auth = Buffer.from(`${username}:${appPassword}`).toString("base64");

    const wpRes = await fetch(`${apiBase}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        title,
        content,
        status: "draft",
      }),
    });

    const data = await wpRes.json();

    return NextResponse.json({
      success: wpRes.ok,
      status: wpRes.status,
      data,
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, message: e?.message ?? "Unexpected error" },
      { status: 500 }
    );
  }
}
