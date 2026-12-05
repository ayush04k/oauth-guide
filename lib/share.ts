import LZString from "lz-string";
import { parseGuide, type Guide } from "./schema.ts";

const MAX_HASH = 100_000;
const MAX_JSON = 500_000;

export function encodeGuide(guide: Guide): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(guide));
}

export function decodeGuide(hash: string): Guide {
  if (!hash || hash.length > MAX_HASH) throw new Error("Missing or oversized guide data");
  const json = LZString.decompressFromEncodedURIComponent(hash);
  if (!json || json.length > MAX_JSON) throw new Error("Unreadable guide data");
  // Links are editable by anyone: never let one claim human testing.
  const guide = parseGuide(JSON.parse(json));
  const strip = <T extends { basis: string; confidence: string }>(c: T) =>
    c.basis === "tested" ? { ...c, basis: "community", confidence: "low" } : c;
  return {
    ...guide,
    testedStatus: "docs_only",
    testedNote: undefined,
    setupTime: strip(guide.setupTime),
    approvalWait: strip(guide.approvalWait),
    accessWithoutVerification: guide.accessWithoutVerification.map(strip),
    accessRequiringVerification: guide.accessRequiringVerification.map(strip),
    requirements: guide.requirements.map(strip),
    policies: guide.policies.map(strip),
    costs: guide.costs.map(strip),
  } as Guide;
}
