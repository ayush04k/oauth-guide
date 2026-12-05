"use client";
import { Info, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { CONFIDENCE, TESTED_MEANING } from "../lib/display.ts";
import type { Confidence } from "../lib/schema.ts";

const ICON = { high: ShieldCheck, medium: Info, low: TriangleAlert };

export default function ConfidenceTag({ level, tested = false }: { level: Confidence; tested?: boolean }) {
  const id = useId();
  // CSS handles hover and keyboard focus; state handles tap. Escape hides all three.
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { label, meaning, action } = CONFIDENCE[level];
  const Icon = ICON[level];
  const reset = () => {
    setOpen(false);
    setDismissed(false);
  };
  return (
    <span className="conf" data-open={open || undefined} data-dismissed={dismissed || undefined} onMouseLeave={() => setDismissed(false)}>
      <button
        type="button"
        className={`tag ${level}`}
        aria-describedby={id}
        onClick={() => {
          setOpen((o) => !o);
          setDismissed(open);
        }}
        onBlur={reset}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            setDismissed(true);
          }
        }}
      >
        <Icon size={14} aria-hidden="true" />
        {label}
      </button>
      <span role="tooltip" id={id} className="tip">
        {tested ? TESTED_MEANING : meaning}
        {action && <strong>What to do: {action}</strong>}
      </span>
    </span>
  );
}
