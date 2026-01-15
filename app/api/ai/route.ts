// app/api/ai/route.ts
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();

  const res = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama3.2",
      prompt: prompt || "自己紹介を日本語で100字以内で書いてください",
      stream: false,
    }),
  });

  if (!res.ok) {
    return new Response("Ollama error", { status: 500 });
  }

  const data = await res.json();

  return Response.json({
    text: data.response,
  });
}
