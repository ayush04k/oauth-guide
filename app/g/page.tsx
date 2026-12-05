"use client";
import { useEffect, useState } from "react";
import GuideView from "../../components/GuideView.tsx";
import type { Guide } from "../../lib/schema.ts";
import { decodeGuide } from "../../lib/share.ts";

export default function SharedGuide() {
  const [state, setState] = useState<{ guide?: Guide; error?: boolean }>({});
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const read = () => {
      try {
        setState({ guide: decodeGuide(window.location.hash.slice(1)) });
      } catch {
        setState({ error: true });
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (state.error) return <p role="alert">This link has no readable guide. It may have been truncated when copied.</p>;
  if (!state.guide) return <p>Loading guide...</p>;
  return (
    <>
      <p className="notice">
        This guide is stored entirely in the link, so anyone can edit it. Check the sources before relying on it.{" "}
        <button
          type="button"
          onClick={() =>
            navigator.clipboard.writeText(window.location.href).then(
              () => setCopied("Copied"),
              () => setCopied("Copy the address bar instead"),
            )
          }
        >
          Copy share link
        </button>{" "}
        <span aria-live="polite">{copied}</span>
      </p>
      <GuideView guide={state.guide} shared />
    </>
  );
}
