"use client";

// Buttons, not #anchors: on shared pages the URL hash holds the guide itself.
export default function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="sections" aria-label="Guide sections">
      {items.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => {
            const el = document.getElementById(s.id);
            el?.scrollIntoView({ block: "start" });
            el?.focus({ preventScroll: true });
          }}
        >
          {s.label}
        </button>
      ))}
    </nav>
  );
}
