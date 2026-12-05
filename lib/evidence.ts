// Evidence rules enforced in code, so they do not depend on the model following the prompt.
import { safeUrl, type Claim, type Guide } from "./schema.ts";

/** Comparison key: ignores fragment, tracking parameters, "www." and trailing slash. */
export function urlKey(url: string): string | null {
  const safe = safeUrl(url);
  if (!safe) return null;
  const u = new URL(safe);
  for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k);
  return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "")}${u.search}`;
}

export function enforceEvidence(
  guide: Guide,
  consulted: Iterable<string>,
  meta: { app: string; website: string; generatedAt: string },
): Guide {
  const seen = new Set([...consulted].map(urlKey).filter(Boolean));
  const dropped = new Set<string>();
  const keep = (url: string) => {
    const key = urlKey(url);
    if (key && seen.has(key)) return true;
    dropped.add(url);
    return false;
  };

  const claim = (c: Claim): Claim => {
    const sources = c.sources.filter((s) => keep(s.url));
    let { basis, confidence } = c;
    // No human attempted anything during generation.
    if (basis === "tested") [basis, confidence] = ["community", "low"];
    const hosts = new Set(sources.map((s) => new URL(s.url).hostname.replace(/^www\./, "")));
    if (sources.length === 0) confidence = "low";
    else if (basis === "community") {
      if (confidence === "high") confidence = "medium";
      if (hosts.size < 2) confidence = "low";
    }
    return { text: c.text, basis, confidence, sources };
  };

  const approvalWait = claim(guide.approvalWait);
  if (approvalWait.sources.length === 0) approvalWait.text = "unknown";

  const links = guide.oauthDocs.links.filter((l) => keep(l.url));
  const result: Guide = {
    ...guide,
    ...meta,
    testedStatus: "docs_only",
    testedNote: undefined,
    setupTime: claim(guide.setupTime),
    approvalWait,
    oauthDocs: {
      links,
      available: guide.oauthDocs.available && links.length > 0,
      status: links.length > 0 ? guide.oauthDocs.status : "unverified",
    },
    accessWithoutVerification: guide.accessWithoutVerification.map(claim),
    accessRequiringVerification: guide.accessRequiringVerification.map(claim),
    requirements: guide.requirements.map(claim),
    policies: guide.policies.map(claim),
    costs: guide.costs.map(claim),
    steps: guide.steps.map((s) => ({ ...s, sources: s.sources.filter(keep) })),
    commonIssues: guide.commonIssues.map((i) => {
      const sources = i.sources.filter(keep);
      // Issues carry no basis field, so "high" cannot be justified from one unsourced entry.
      return { ...i, sources, confidence: sources.length === 0 ? "low" : i.confidence };
    }),
    uncertainties: [...guide.uncertainties],
  };
  if (dropped.size > 0) {
    result.uncertainties.push(
      `${dropped.size} cited URL(s) were removed because they did not appear in this run's web search results. Statements left without a source were marked low confidence.`,
    );
  }
  return result;
}
