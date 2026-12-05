"use client";
import { useEffect, useRef, useState } from "react";
import { faviconUrl } from "../lib/display.ts";

/** App favicon over a letter tile. The tile stays if there is no real icon. */
export default function AppLogo({ app, website }: { app: string; website: string }) {
  const src = faviconUrl(website);
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");

  // The service answers unknown domains with a 16px placeholder globe; treat that as missing.
  const settle = (img: HTMLImageElement) => setState(img.naturalWidth > 16 ? "ok" : "failed");

  // The image may finish before hydration, when onLoad and onError would never fire.
  useEffect(() => {
    setState("loading");
    if (ref.current?.complete) settle(ref.current);
  }, [src]);

  const letter = app.replace(/^\[[^\]]*\]\s*/, "").charAt(0).toUpperCase() || "?";
  return (
    <span className={`logo ${state}`} aria-hidden="true">
      <span>{letter}</span>
      {src && state !== "failed" && (
        <img ref={ref} src={src} alt="" referrerPolicy="no-referrer" onLoad={(e) => settle(e.currentTarget)} onError={() => setState("failed")} />
      )}
    </span>
  );
}
