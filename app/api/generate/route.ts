import fs from "node:fs/promises";
import path from "node:path";
import OpenAI from "openai";
import { buildRequest, consume, type Progress } from "../../../lib/agent.ts";
import { mockStream } from "../../../lib/mock.ts";
import { allow } from "../../../lib/ratelimit.ts";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_INPUT = 200;
// Stop before the platform kills the function, so the browser gets a readable error.
const DEADLINE_MS = 280_000;

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Send JSON.", 415);
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return fail("Request too large.", 413);
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query) return fail("Enter an app name or website.", 400);
  if (query.length > MAX_INPUT) return fail(`Keep the input under ${MAX_INPUT} characters.`, 400);

  const mock = process.env.MOCK_OPENAI === "1" && process.env.VERCEL_ENV !== "production";
  if (!mock && !process.env.OPENAI_API_KEY) return fail("The server has no OPENAI_API_KEY configured.", 503);

  // Vercel sets these headers itself. Behind other proxies, check that clients cannot spoof them.
  const ip =
    request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!allow(ip, Number(process.env.RATE_LIMIT_PER_HOUR) || 5)) {
    return fail("Rate limit reached. Try again later.", 429);
  }

  const instructions = await fs.readFile(path.join(process.cwd(), "skills", "oauth-guide", "SKILL.md"), "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const abort = new AbortController();
  const signal = AbortSignal.any([abort.signal, request.signal, AbortSignal.timeout(DEADLINE_MS)]);
  const timedOut = "Research hit the time limit. Try again.";
  const encoder = new TextEncoder();
  let ping: ReturnType<typeof setInterval>;

  // Newline-delimited JSON, one Progress object per line.
  const stream = new ReadableStream({
    async start(controller) {
      const send = (line: string) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(line + "\n"));
      };
      const emit = (p: Progress) => send(JSON.stringify(p));
      ping = setInterval(() => send(""), 15_000);
      try {
        const events = mock
          ? mockStream(400)
          : await new OpenAI({ maxRetries: 1 }).responses.create(buildRequest(instructions, query, today), { signal });
        for await (const p of consume(events, query, today)) {
          // The SDK ends an aborted stream quietly, so name the real cause.
          emit(p.type === "error" && signal.aborted ? { type: "error", message: timedOut } : p);
        }
      } catch (error) {
        console.error("generate failed:", error instanceof Error ? error.message : error);
        emit({
          type: "error",
          message: signal.aborted ? timedOut : "Generation failed. Check the server logs.",
        });
      } finally {
        clearInterval(ping);
        if (!abort.signal.aborted) controller.close();
      }
    },
    cancel() {
      clearInterval(ping);
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}
