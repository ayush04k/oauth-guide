import Link from "next/link";
import Generator from "../components/Generator.tsx";
import { loadGuides } from "../lib/guides.ts";

export default function Home() {
  const guides = loadGuides();
  return (
    <>
      <h1>What will it take to get your OAuth app approved?</h1>
      <p>
        An agent searches the provider&apos;s docs and public reports, then writes a shareable guide: what works before
        review, what review needs, how long it may take, and what is still unknown.
      </p>
      <Generator />
      <h2>Example guides</h2>
      {guides.length === 0 ? (
        <p className="muted">No example guides yet.</p>
      ) : (
        <ul className="cards">
          {guides.map(({ slug, guide }) => (
            <li key={slug}>
              <Link href={`/guides/${slug}`}>{guide.app}</Link>{" "}
              <span className="badge">{guide.verdict.difficulty}</span>
              <p className="muted">{guide.verdict.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
