// Single source of truth for the guide shape: TS types, the strict JSON Schema sent to
// the model, and the runtime validator used for model output, seed files and share links.

export type Confidence = "high" | "medium" | "low";
export type Basis = "tested" | "official_docs" | "community";
export type Source = { url: string; date: string | null };
export type Claim = { text: string; confidence: Confidence; basis: Basis; sources: Source[] };
export type Guide = {
  app: string;
  website: string;
  provider: string;
  generatedAt: string;
  testedStatus: "docs_only" | "partly_tested";
  /** Hand-written, seed guides only: says exactly what was tried. Not part of the model's schema. */
  testedNote?: string;
  verdict: { difficulty: "easy" | "medium" | "hard" | "unknown"; reason: string };
  setupTime: Claim;
  approvalWait: Claim;
  oauthDocs: {
    available: boolean;
    links: { title: string; url: string; lastModified: string | null }[];
    status: "live" | "restricted" | "unverified";
  };
  accessWithoutVerification: Claim[];
  accessRequiringVerification: Claim[];
  requirements: Claim[];
  policies: Claim[];
  costs: Claim[];
  steps: { title: string; detail: string; who: "agent" | "you"; ifBlocked: string; sources: string[] }[];
  commonIssues: { issue: string; fixable: "yes" | "no" | "unclear"; fix: string; confidence: Confidence; sources: string[] }[];
  uncertainties: string[];
};

type Schema = {
  type: string | string[];
  enum?: string[];
  items?: Schema;
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: false;
};

const str: Schema = { type: "string" };
const nullableStr: Schema = { type: ["string", "null"] };
const oneOf = (...values: string[]): Schema => ({ type: "string", enum: values });
const arr = (items: Schema): Schema => ({ type: "array", items });
const obj = (properties: Record<string, Schema>): Schema => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const confidence = oneOf("high", "medium", "low");
const claim = obj({
  text: str,
  confidence,
  basis: oneOf("tested", "official_docs", "community"),
  sources: arr(obj({ url: str, date: nullableStr })),
});

export const guideSchema = obj({
  app: str,
  website: str,
  provider: str,
  generatedAt: str,
  testedStatus: oneOf("docs_only", "partly_tested"),
  verdict: obj({ difficulty: oneOf("easy", "medium", "hard", "unknown"), reason: str }),
  setupTime: claim,
  approvalWait: claim,
  oauthDocs: obj({
    available: { type: "boolean" },
    links: arr(obj({ title: str, url: str, lastModified: nullableStr })),
    status: oneOf("live", "restricted", "unverified"),
  }),
  accessWithoutVerification: arr(claim),
  accessRequiringVerification: arr(claim),
  requirements: arr(claim),
  policies: arr(claim),
  costs: arr(claim),
  steps: arr(obj({ title: str, detail: str, who: oneOf("agent", "you"), ifBlocked: str, sources: arr(str) })),
  commonIssues: arr(
    obj({ issue: str, fixable: oneOf("yes", "no", "unclear"), fix: str, confidence, sources: arr(str) }),
  ),
  uncertainties: arr(str),
});

// Returns a cleaned copy (unknown keys dropped, absent nullable fields set to null) or throws.
function check(value: unknown, schema: Schema, path: string): unknown {
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  const fail = (): never => {
    throw new Error(`Invalid guide at ${path}`);
  };
  if (types.includes("null") && value == null) return null;
  if (types.includes("object")) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) fail();
    const record = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(schema.properties!).map(([k, s]) => [k, check(record[k], s, `${path}.${k}`)]),
    );
  }
  if (types.includes("array")) {
    if (!Array.isArray(value)) fail();
    return (value as unknown[]).map((v, i) => check(v, schema.items!, `${path}[${i}]`));
  }
  if (!types.includes(typeof value)) fail();
  if (schema.enum && !schema.enum.includes(value as string)) fail();
  return value;
}

export function parseGuide(value: unknown): Guide {
  const guide = check(value, guideSchema, "guide") as Guide;
  const note = (value as { testedNote?: unknown }).testedNote;
  return typeof note === "string" ? { ...guide, testedNote: note } : guide;
}

/** Only http(s) URLs are ever rendered as links: guides from share links are untrusted. */
export function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}
