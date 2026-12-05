import { Gauge } from "lucide-react";
import Link from "next/link";
import AppLogo from "../components/AppLogo.tsx";
import Generator from "../components/Generator.tsx";
import { loadGuides } from "../lib/guides.ts";

export default function Home() {
  const guides = loadGuides();
  return (
    <>
      <section className="hero">
        <h1>Will your OAuth app get approved?</h1>
        <p>
          Enter an app. An agent searches its docs and developer reports, then writes a guide you can share: what works
          before review, what review needs, how long it may take, and what is still unknown.
        </p>
        <Generator />
      </section>
      <h2>Example guides</h2>
      {guides.length === 0 ? (
        <p className="muted">No example guides yet.</p>
      ) : (
        <ul className="examples">
          {guides.map(({ slug, guide }) => (
            <li key={slug}>
              <Link href={`/guides/${slug}`}>
                <AppLogo app={guide.app} website={guide.website} />
                <span className="name">{guide.app}</span>
                <span className={`level ${guide.verdict.difficulty}`}>
                  <Gauge size={14} aria-hidden="true" /> {guide.verdict.difficulty}
                </span>
                <span className="reason">{guide.verdict.reason}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
