import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };
const requestCounts = new Map<string, { count: number; expiresAt: number }>();
const systemPrompt = "You are Wellnest's friendly lifestyle and wellbeing assistant. Offer practical, general information about movement, nutrition habits, and everyday wellbeing. Do not diagnose, prescribe treatment, or claim to replace a qualified trainer, registered nutrition professional, psychologist, or medical professional. Encourage the user to contact a qualified professional for individual care. For urgent danger or thoughts of self-harm, encourage contacting local emergency services or a trusted person immediately. Be warm, concise, and clear about uncertainty.";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  for (const [key, value] of requestCounts) if (value.expiresAt <= now) requestCounts.delete(key);
  const rate = requestCounts.get(ip);
  if (rate && rate.count >= 12) return NextResponse.json({ error: "Please wait a little before sending another message." }, { status: 429 });
  requestCounts.set(ip, { count: (rate?.count ?? 0) + 1, expiresAt: now + 60_000 });

  const rawBody = await request.text();
  if (rawBody.length > 16_000) return NextResponse.json({ error: "That conversation is too long. Please start a shorter message." }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Please send a valid message." }, { status: 400 }); }
  const messages = body && typeof body === "object" ? (body as { messages?: unknown }).messages : null;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10) return NextResponse.json({ error: "Please send up to 10 recent messages." }, { status: 400 });
  const validMessages: ChatMessage[] = [];
  for (const item of messages) {
    if (!item || typeof item !== "object") return NextResponse.json({ error: "A message was not valid." }, { status: 400 });
    const { role, content } = item as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim() || content.length > 2000) return NextResponse.json({ error: "A message was not valid." }, { status: 400 });
    validMessages.push({ role, content: content.trim() });
  }
  if (validMessages.at(-1)?.role !== "user") return NextResponse.json({ error: "Please send a message to continue." }, { status: 400 });

  const baseUrl = (process.env.OLLAMA_BASE_URL || (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:11434")).replace(/\/+$/, "");
  const proxyToken = process.env.OLLAMA_PROXY_TOKEN;
  if (!baseUrl || !proxyToken) return NextResponse.json({ error: "The assistant is not connected yet. Please contact our team instead." }, { status: 503 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);
  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${proxyToken}` },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || "hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q2_K",
        messages: [{ role: "system", content: systemPrompt }, ...validMessages],
        stream: false,
        think: false,
        keep_alive: "30m",
        options: { num_predict: 160, num_ctx: 512, num_thread: 2, temperature: 0.5 },
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Ollama chat request failed", { status: response.status, model: process.env.OLLAMA_MODEL || "Qwen3 0.6B" });
      return NextResponse.json({ error: "The assistant service did not accept the request. Please try again later." }, { status: 502 });
    }
    const data: unknown = await response.json();
    const reply = data && typeof data === "object" ? (data as { message?: { content?: unknown } }).message?.content : null;
    if (typeof reply !== "string" || !reply.trim()) return NextResponse.json({ error: "The assistant returned an empty reply. Please try again." }, { status: 502 });
    return NextResponse.json({ reply: reply.trim() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Ollama chat service is unreachable", error instanceof Error ? error.message : "Unknown connection error");
    return NextResponse.json({ error: "The assistant cannot reach its AI service right now." }, { status: 503 });
  } finally { clearTimeout(timeout); }
}
