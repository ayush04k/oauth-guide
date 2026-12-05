// Fake Responses API stream for local UI and parser testing (MOCK_OPENAI=1). Entirely fictional.
import type { ResponseStreamEvent } from "openai/resources/responses/responses";
import type { Claim, Guide } from "./schema.ts";

const DOCS = "https://docs.example.com/oauth";
const FORUM = "https://forum.example.org/t/review-wait";

const claim = (text: string, extra: Partial<Claim> = {}): Claim => ({
  text,
  confidence: "high",
  basis: "official_docs",
  sources: [{ url: DOCS, date: null }],
  ...extra,
});

export const mockGuide: Guide = {
  app: "[MOCK] Example App",
  website: "https://example.com",
  provider: "Example Inc. (fictional)",
  generatedAt: "1970-01-01",
  testedStatus: "partly_tested",
  verdict: { difficulty: "medium", reason: "Mock data for testing only." },
  setupTime: claim("About 30 minutes (mock)"),
  approvalWait: claim("2 weeks (mock)", { basis: "community", sources: [{ url: FORUM, date: "2026-01-10" }] }),
  oauthDocs: { available: true, status: "live", links: [{ title: "OAuth docs", url: DOCS, lastModified: null }] },
  accessWithoutVerification: [claim("Test with your own account (mock)")],
  accessRequiringVerification: [claim("Public install (mock)", { basis: "tested" })],
  requirements: [claim("Privacy policy URL (mock)")],
  policies: [claim("Invented source that must be removed (mock)", { sources: [{ url: "https://invented.example.net/x", date: null }] })],
  costs: [],
  steps: [
    { title: "Add the callback route", detail: "Mock step.", who: "agent", ifBlocked: "Check the redirect URI.", sources: [DOCS] },
    { title: "Create the app in the console", detail: "Mock step.", who: "you", ifBlocked: "Ask an admin.", sources: [] },
  ],
  commonIssues: [{ issue: "redirect_uri_mismatch (mock)", fixable: "yes", fix: "Match the URI exactly.", confidence: "medium", sources: [DOCS] }],
  uncertainties: ["This is mock output. Nothing here is real."],
};

export async function* mockStream(delayMs = 0, text = JSON.stringify(mockGuide)): AsyncGenerator<ResponseStreamEvent> {
  const events = [
    { type: "response.created" },
    { type: "response.web_search_call.searching" },
    {
      type: "response.output_item.done",
      item: { type: "web_search_call", action: { type: "search", queries: ["example oauth app review"], sources: [{ type: "url", url: DOCS }, { type: "url", url: FORUM }] } },
    },
    { type: "response.output_item.done", item: { type: "web_search_call", action: { type: "open_page", url: DOCS } } },
    { type: "response.output_text.delta", delta: text.slice(0, 20) },
    { type: "response.completed", response: { output: [{ type: "message", content: [{ type: "output_text", text, annotations: [] }] }] } },
  ];
  for (const event of events) {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    yield event as unknown as ResponseStreamEvent;
  }
}
