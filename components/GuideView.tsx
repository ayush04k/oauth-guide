import {
  BookOpen, Bot, ChevronRight, CircleHelp, ClipboardList, ExternalLink, Gauge, Hourglass, Link2, ListOrdered,
  Lock, LockOpen, ShieldAlert, Timer, User, Wallet, Wrench, type LucideIcon,
} from "lucide-react";
import { BASIS, HOW_TO_READ, statusLine } from "../lib/display.ts";
import { safeUrl, type Claim, type Guide } from "../lib/schema.ts";
import AppLogo from "./AppLogo.tsx";
import ConfidenceTag from "./ConfidenceTag.tsx";
import SectionNav from "./SectionNav.tsx";

function Link({ url, label }: { url: string; label?: string }) {
  const safe = safeUrl(url);
  if (!safe) return <span>{label ?? url}</span>;
  const u = new URL(safe);
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer nofollow">
      {label ?? u.hostname.replace(/^www\./, "") + (u.pathname === "/" ? "" : u.pathname)}
      <ExternalLink size={12} aria-hidden="true" />
    </a>
  );
}

function Sources({ items }: { items: { url: string; date?: string | null }[] }) {
  if (items.length === 0) return <p className="nosource">No source</p>;
  return (
    <details className="sources">
      <summary>
        <ChevronRight size={14} aria-hidden="true" />
        {items.length === 1 ? "1 source" : `${items.length} sources`}
      </summary>
      <ul>
        {items.map((s, i) => (
          <li key={i}>
            <Link url={s.url} />
            {s.date && <span className="muted"> {s.date}</span>}
          </li>
        ))}
      </ul>
    </details>
  );
}

function Evidence({ claim }: { claim: Claim }) {
  return (
    <>
      <div className="evidence">
        <ConfidenceTag level={claim.confidence} tested={claim.basis === "tested"} />
        <span className={claim.basis === "tested" ? "basis tested" : "basis"}>{BASIS[claim.basis]}</span>
      </div>
      <Sources items={claim.sources} />
    </>
  );
}

function Section({ id, title, icon: Icon, tone, children }: { id: string; title: string; icon: LucideIcon; tone: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`block ${tone}`} tabIndex={-1}>
      <h2>
        <span className="chip">
          <Icon size={20} aria-hidden="true" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Claims({ items }: { items: Claim[] }) {
  if (items.length === 0) return <p className="muted">Nothing recorded. This does not mean there is nothing.</p>;
  return (
    <ul className="items">
      {items.map((c, i) => (
        <li key={i}>
          <p>{c.text}</p>
          <Evidence claim={c} />
        </li>
      ))}
    </ul>
  );
}

const NAV = [
  { id: "docs", label: "Docs" },
  { id: "open", label: "Before review" },
  { id: "review", label: "Needs review" },
  { id: "requirements", label: "Requirements" },
  { id: "steps", label: "Steps" },
  { id: "issues", label: "Issues" },
  { id: "policies", label: "Restrictions" },
  { id: "costs", label: "Costs" },
  { id: "unknowns", label: "Unknowns" },
];

export default function GuideView({ guide, shared = false }: { guide: Guide; shared?: boolean }) {
  return (
    <article>
      <header className="guide-head">
        <AppLogo app={guide.app} website={guide.website} />
        <div>
          <h1>{guide.app}</h1>
          <p>OAuth approval guide</p>
        </div>
      </header>
      <p className="meta">
        <span>{guide.provider}</span>
        {guide.website && <Link url={guide.website} />}
        <span>Generated {guide.generatedAt}</span>
      </p>

      <aside className="howto" aria-labelledby="howto">
        <h2 id="howto">
          <BookOpen size={18} aria-hidden="true" /> How to read this guide
        </h2>
        <ol>
          {HOW_TO_READ.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <p className="status">{statusLine(guide.testedStatus === "partly_tested", shared, guide.testedNote)}</p>
      </aside>

      <div className="summary">
        <div className={`card difficulty ${guide.verdict.difficulty}`}>
          <h2>
            <Gauge size={18} aria-hidden="true" /> Difficulty
          </h2>
          <p className="big word">{guide.verdict.difficulty}</p>
          <p>{guide.verdict.reason}</p>
        </div>
        <div className="card">
          <h2>
            <Timer size={18} aria-hidden="true" /> Setup time
          </h2>
          <p className="big">{guide.setupTime.text}</p>
          <Evidence claim={guide.setupTime} />
        </div>
        <div className="card">
          <h2>
            <Hourglass size={18} aria-hidden="true" /> Approval wait
          </h2>
          <p className="big">{guide.approvalWait.text}</p>
          <Evidence claim={guide.approvalWait} />
        </div>
      </div>

      <SectionNav items={NAV} />

      <Section id="docs" title="OAuth documentation" icon={Link2} tone="blue">
        <p>
          Status: <strong>{guide.oauthDocs.status}</strong>
          {!guide.oauthDocs.available && ". No available documentation confirmed."}
        </p>
        <ul className="items">
          {guide.oauthDocs.links.map((l, i) => (
            <li key={i}>
              <Link url={l.url} label={l.title} />
              <div className="muted">Last modified: {l.lastModified ?? "unknown"}</div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="open" title="Works without verification" icon={LockOpen} tone="green">
        <Claims items={guide.accessWithoutVerification} />
      </Section>
      <Section id="review" title="Requires verification" icon={Lock} tone="amber">
        <Claims items={guide.accessRequiringVerification} />
      </Section>
      <Section id="requirements" title="Requirements" icon={ClipboardList} tone="blue">
        <Claims items={guide.requirements} />
      </Section>

      <Section id="steps" title="Steps" icon={ListOrdered} tone="violet">
        <ol className="timeline">
          {guide.steps.map((s, i) => (
            <li key={i} className={s.who}>
              <span className="num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step">
                <span className={`who ${s.who}`}>
                  {s.who === "agent" ? <Bot size={14} aria-hidden="true" /> : <User size={14} aria-hidden="true" />}
                  {s.who === "agent" ? "Agent" : "You"}
                </span>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
                {s.ifBlocked && (
                  <p className="blocked">
                    <strong>If blocked:</strong> {s.ifBlocked}
                  </p>
                )}
                <Sources items={s.sources.map((url) => ({ url }))} />
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="issues" title="Common issues" icon={Wrench} tone="amber">
        {guide.commonIssues.length === 0 && <p className="muted">None recorded.</p>}
        <ul className="items">
          {guide.commonIssues.map((c, i) => (
            <li key={i}>
              <h3>{c.issue}</h3>
              <p>{c.fix}</p>
              <div className="evidence">
                <ConfidenceTag level={c.confidence} />
                <span className="basis">Fixable: {c.fixable}</span>
              </div>
              <Sources items={c.sources.map((url) => ({ url }))} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="policies" title="Restrictions and Policies to Note" icon={ShieldAlert} tone="red">
        <Claims items={guide.policies} />
      </Section>
      <Section id="costs" title="Costs" icon={Wallet} tone="green">
        <Claims items={guide.costs} />
      </Section>

      <Section id="unknowns" title="What we are not sure about" icon={CircleHelp} tone="slate">
        {guide.uncertainties.length === 0 ? (
          <p className="muted">None listed. Still verify before relying on this.</p>
        ) : (
          <ul className="items">
            {guide.uncertainties.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        )}
      </Section>
    </article>
  );
}
