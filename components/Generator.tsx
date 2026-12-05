"use client";
import { Check, FileText, LoaderCircle, PenLine, Search, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Progress } from "../lib/agent.ts";
import { encodeGuide } from "../lib/share.ts";

const STAGES = [
  { label: "Start research", icon: Sparkles },
  { label: "Search and read sources", icon: Search },
  { label: "Write the guide", icon: PenLine },
];

export default function Generator() {
  const [query, setQuery] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [busy]);
  useEffect(() => () => abort.current?.abort(), []);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setLog([]);
    setSeconds(0);
    abort.current = new AbortController();
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
        signal: abort.current.signal,
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines.filter(Boolean)) {
          const p = JSON.parse(line) as Progress;
          if (p.type === "error") throw new Error(p.message);
          if (p.type === "guide") {
            // Full navigation so the share page reads the hash on load.
            window.location.assign(`/g#${encodeGuide(p.guide)}`);
            return;
          }
          setLog((l) => (l[l.length - 1] === p.message ? l : [...l, p.message]));
        }
      }
      throw new Error("The connection closed before a guide arrived.");
    } catch (e) {
      if (!abort.current?.signal.aborted) setError((e as Error).message);
    }
    setBusy(false);
  }

  // Restore the form if the browser brings this page back from its back/forward cache.
  useEffect(() => {
    const restore = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const activity = log.filter((m) => /^(Searched|Read): /.test(m)).reverse();
  const stage = log.includes("Writing the guide") ? 2 : log.length > 0 ? 1 : 0;

  return (
    <div>
      <form onSubmit={generate}>
        <label htmlFor="q">App name or website</label>
        <div className="row">
          <input id="q" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={200} required placeholder="e.g. Slack or https://slack.com" />
          <button disabled={busy}>{busy ? "Researching..." : "Generate guide"}</button>
        </div>
      </form>
      {busy && (
        <div className="progress">
          <div className="progress-head">
            <h2>Researching {query}</h2>
            <span className="clock">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </div>
          <ol className="stages">
            {STAGES.map(({ label, icon: Icon }, i) => (
              <li key={label} className={i < stage ? "done" : i === stage ? "now" : "next"} aria-current={i === stage ? "step" : undefined}>
                {i < stage ? <Check size={18} aria-hidden="true" /> : i === stage ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Icon size={18} aria-hidden="true" />}
                {label}
              </li>
            ))}
          </ol>
          <p className="muted">This can take a few minutes. Keep this tab open.</p>
          <button
            type="button"
            className="plain"
            onClick={() => {
              abort.current?.abort();
              setBusy(false);
            }}
          >
            Cancel
          </button>
        </div>
      )}
      {(busy || error) && activity.length > 0 && (
        <ul className="log" aria-live="polite">
          {activity.map((m, i) => (
            <li key={i}>
              {m.startsWith("Read: ") ? <FileText size={15} aria-hidden="true" /> : <Search size={15} aria-hidden="true" />}
              {m}
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
