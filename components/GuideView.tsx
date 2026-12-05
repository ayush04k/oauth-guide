import { safeUrl, type Claim, type Guide } from "../lib/schema.ts";

const BASIS = { tested: "tested", official_docs: "official docs", community: "community reports" };

function Link({ url, label }: { url: string; label?: string }) {
  const safe = safeUrl(url);
  if (!safe) return <span>{label ?? url}</span>;
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer nofollow">
      {label ?? new URL(safe).hostname.replace(/^www\./, "")}
    </a>
  );
}

function Sources({ items }: { items: { url: string; date?: string | null }[] }) {
  if (items.length === 0) return <span className="muted">No source</span>;
  return (
    <span className="sources">
      {items.map((s, i) => (
        <span key={i}>
          <Link url={s.url} />
          {s.date ? ` (${s.date})` : ""}
        </span>
      ))}
    </span>
  );
}

function Evidence({ claim }: { claim: Claim }) {
  return (
    <div className="evidence">
      <span className={`badge ${claim.confidence}`}>{claim.confidence} confidence</span>
      <span className="badge">{BASIS[claim.basis]}</span>
      <Sources items={claim.sources} />
    </div>
  );
}

function Claims({ title, items }: { title: string; items: Claim[] }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="muted">Nothing recorded. This does not mean there is nothing.</p>
      ) : (
        <ul className="cards">
          {items.map((c, i) => (
            <li key={i}>
              <p>{c.text}</p>
              <Evidence claim={c} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function GuideView({ guide }: { guide: Guide }) {
  return (
    <article>
      <header>
        <h1>{guide.app}: OAuth approval guide</h1>
        <p className="muted">
          {guide.provider}
          {guide.website && (
            <>
              {" · "}
              <Link url={guide.website} />
            </>
          )}
          {" · generated "}
          {guide.generatedAt}
        </p>
        <p className="notice">
          {guide.testedStatus === "partly_tested"
            ? "Partly tested: some items were tried by a person. Check each item's basis."
            : "Docs only: researched from public pages. Nobody has tried these steps."}
        </p>
      </header>

      <div className="summary">
        <div>
          <h3>Difficulty</h3>
          <p className="big">{guide.verdict.difficulty}</p>
          <p>{guide.verdict.reason}</p>
        </div>
        <div>
          <h3>Setup time</h3>
          <p className="big">{guide.setupTime.text}</p>
          <Evidence claim={guide.setupTime} />
        </div>
        <div>
          <h3>Approval wait</h3>
          <p className="big">{guide.approvalWait.text}</p>
          <Evidence claim={guide.approvalWait} />
        </div>
      </div>

      <section>
        <h2>OAuth documentation</h2>
        <p>
          Status: <strong>{guide.oauthDocs.status}</strong>
          {!guide.oauthDocs.available && " · no available documentation confirmed"}
        </p>
        <ul>
          {guide.oauthDocs.links.map((l, i) => (
            <li key={i}>
              <Link url={l.url} label={l.title} />
              <span className="muted"> · last modified {l.lastModified ?? "unknown"}</span>
            </li>
          ))}
        </ul>
      </section>

      <Claims title="Works without verification" items={guide.accessWithoutVerification} />
      <Claims title="Requires verification" items={guide.accessRequiringVerification} />
      <Claims title="Requirements" items={guide.requirements} />

      <section>
        <h2>Steps</h2>
        <ol className="cards">
          {guide.steps.map((s, i) => (
            <li key={i}>
              <h3>
                {i + 1}. {s.title} <span className="badge">{s.who === "agent" ? "coding agent can do" : "you do"}</span>
              </h3>
              <p>{s.detail}</p>
              {s.ifBlocked && (
                <p>
                  <strong>If blocked:</strong> {s.ifBlocked}
                </p>
              )}
              <Sources items={s.sources.map((url) => ({ url }))} />
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Common issues</h2>
        {guide.commonIssues.length === 0 && <p className="muted">None recorded.</p>}
        <ul className="cards">
          {guide.commonIssues.map((c, i) => (
            <li key={i}>
              <h3>{c.issue}</h3>
              <p>{c.fix}</p>
              <div className="evidence">
                <span className={`badge ${c.confidence}`}>{c.confidence} confidence</span>
                <span className="badge">fixable: {c.fixable}</span>
                <Sources items={c.sources.map((url) => ({ url }))} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Claims title="Policies" items={guide.policies} />
      <Claims title="Costs" items={guide.costs} />

      <section>
        <h2>What we are not sure about</h2>
        {guide.uncertainties.length === 0 ? (
          <p className="muted">None listed. Still verify before relying on this.</p>
        ) : (
          <ul>
            {guide.uncertainties.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
