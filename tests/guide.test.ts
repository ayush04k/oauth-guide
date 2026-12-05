import assert from "node:assert/strict";
import { test } from "node:test";
import { consume, type Progress } from "../lib/agent.ts";
import { faviconUrl, statusLine } from "../lib/display.ts";
import { urlKey } from "../lib/evidence.ts";
import { loadGuides } from "../lib/guides.ts";
import { mockGuide, mockStream } from "../lib/mock.ts";
import { allow } from "../lib/ratelimit.ts";
import { guideSchema, parseGuide, safeUrl } from "../lib/schema.ts";
import { decodeGuide, encodeGuide } from "../lib/share.ts";

async function run(stream = mockStream()) {
  const out: Progress[] = [];
  for await (const p of consume(stream, "Example", "2026-01-02")) out.push(p);
  return out;
}
async function* of(...events: object[]) {
  for (const e of events) yield e as never;
}

test("mock stream yields progress and an evidence-checked guide", async () => {
  const out = await run();
  assert.ok(out.some((p) => p.type === "search" && p.message.includes("example oauth app review")));
  const last = out.at(-1)!;
  assert.equal(last.type, "guide");
  if (last.type !== "guide") return;
  const g = last.guide;
  assert.equal(g.testedStatus, "docs_only");
  assert.equal(g.generatedAt, "2026-01-02");
  assert.deepEqual([g.accessRequiringVerification[0].basis, g.accessRequiringVerification[0].confidence], ["community", "low"]);
  assert.equal(g.approvalWait.confidence, "low", "single community report");
  assert.deepEqual(g.policies[0].sources, []);
  assert.equal(g.policies[0].confidence, "low");
  assert.ok(g.uncertainties.some((u) => u.startsWith("1 cited URL")));
});

test("unsourced approval wait becomes unknown", async () => {
  const g = structuredClone(mockGuide);
  g.approvalWait.sources = [];
  const last = (await run(mockStream(0, JSON.stringify(g)))).at(-1)!;
  assert.equal(last.type === "guide" && last.guide.approvalWait.text, "unknown");
});

test("bad streams end in an error", async () => {
  for (const stream of [
    mockStream(0, "{not json"),
    mockStream(0, "{}"),
    of({ type: "response.incomplete", response: { incomplete_details: { reason: "max_output_tokens" } } }),
    of({ type: "response.failed" }),
    of({ type: "error" }),
    of({ type: "response.completed", response: { output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] } }),
    of({ type: "response.created" }),
  ]) {
    assert.equal((await run(stream)).at(-1)!.type, "error");
  }
});

test("share links round-trip, reject junk and cannot claim testing", () => {
  const decoded = decodeGuide(encodeGuide(mockGuide));
  assert.equal(decoded.app, mockGuide.app);
  assert.equal(decoded.testedStatus, "docs_only");
  assert.equal(decoded.accessRequiringVerification[0].basis, "community");
  for (const bad of ["", "garbage", "x".repeat(200_000)]) assert.throws(() => decodeGuide(bad));
});

test("validator, URL safety and strict schema", () => {
  assert.throws(() => parseGuide({ ...mockGuide, verdict: { difficulty: "trivial", reason: "" } }));
  assert.equal(safeUrl("javascript:alert(1)"), null);
  assert.equal(urlKey("https://www.a.com/x/?utm_source=openai#y"), urlKey("https://a.com/x"));
  const walk = (s: any) => {
    if (s.type === "object") {
      assert.equal(s.additionalProperties, false);
      assert.deepEqual(s.required, Object.keys(s.properties));
      Object.values(s.properties).forEach(walk);
    }
    if (s.items) walk(s.items);
  };
  walk(guideSchema);
});

test("rate limit window", () => {
  assert.ok(allow("t", 2, 0) && allow("t", 2, 1));
  assert.equal(allow("t", 2, 2), false);
  assert.ok(allow("t", 2, 3_600_002));
});

test("every seed guide present is valid", () => {
  loadGuides();
});

test("favicon URL uses only the website host", () => {
  assert.equal(faviconUrl("https://slack.com/a?token=x"), "https://www.google.com/s2/favicons?domain=slack.com&sz=128");
  assert.equal(faviconUrl("javascript:alert(1)"), null);
  assert.equal(faviconUrl(""), null);
});

test("untested status lines never claim testing", () => {
  for (const shared of [true, false]) assert.match(statusLine(false, shared), /Setup not attempted\.$/);
});

test("only the GitHub seed claims testing, and the note never survives a share link", () => {
  for (const { slug, guide } of loadGuides()) {
    const tested = JSON.stringify(guide).includes('"basis":"tested"');
    assert.equal(tested, slug === "github", slug);
    assert.equal(guide.testedStatus, slug === "github" ? "partly_tested" : "docs_only", slug);
    if (slug === "github") {
      assert.match(guide.testedNote!, /Only app registration was tested, by an agent in a browser/);
      assert.equal(decodeGuide(encodeGuide(guide)).testedNote, undefined);
    }
  }
});
