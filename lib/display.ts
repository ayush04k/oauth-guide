// Reader-facing wording, shared by the guide, the tooltips and the tests.
import { safeUrl, type Basis, type Confidence } from "./schema.ts";

export const CONFIDENCE: Record<Confidence, { label: string; meaning: string; action?: string }> = {
  high: { label: "High confidence", meaning: "Current official docs, with no conflicting source found." },
  medium: { label: "Medium confidence", meaning: "Official docs are unclear, or several independent recent reports agree." },
  low: {
    label: "Low confidence",
    meaning: "A single, old, conflicting or missing source.",
    action: "Confirm on the provider's current docs or with their support before you rely on it.",
  },
};

export const BASIS: Record<Basis, string> = {
  tested: "Tested directly",
  official_docs: "Official docs",
  community: "Community reports",
};

/** Tooltip text for claims that were observed rather than read. */
export const TESTED_MEANING = "Observed directly in a test of this step. It may differ for your account.";

export const HOW_TO_READ = [
  "Start with the three cards: difficulty, setup time and approval wait.",
  "Tap or hover a confidence tag to see what it means. Check low ones yourself.",
  "In Steps, “Agent” is work a coding agent can do. “You” needs your account or decision.",
];

export const statusLine = (partlyTested: boolean, shared: boolean, note?: string) =>
  partlyTested
    ? (note ?? "Partly tested. Check each item's basis.")
    : shared
      ? "Compiled from web sources. Setup not attempted."
      : "Checked against documentation. Setup not attempted.";

/** Favicon service URL for the website's hostname, or null when there is no usable website. */
export function faviconUrl(website: string): string | null {
  const safe = safeUrl(website);
  if (!safe) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(safe).hostname)}&sz=128`;
}
