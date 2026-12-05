# Verification notes (2026-12-05)

Gmail, Slack and LinkedIn are `docs_only`: no app was registered, no console was opened and no flow was run. GitHub is `partly_tested` (see "GitHub registration test" below). The sections before it describe the documentation research.

**Method limit:** pages were read through a fetch tool that returns a model-written summary, sometimes with short quotes, not the raw page. "Checked" below means checked against that output. A person should open the pages before relying on exact wording or numbers.

## Re-fetched after drafting

| Claim | Page | Result |
|---|---|---|
| Slack: 10 active-workspace installs, held through review (2026-09-01) | docs.slack.dev changelog | Matches |
| Slack: preliminary up to 10 business days; functional up to 10 weeks new, 6 weeks resubmissions | Marketplace review guide | Matches |
| GitHub: 8-hour access token, 6-month unused refresh token, 10-token limit, wildcard matching for single-callback apps before 2026-08-03 | Authorizing OAuth apps | Matches (quoted) |
| Google: 100 test users, 7-day expiry, 100 new-user cap | Help 15549945 | Matches |
| Gmail: send sensitive; readonly and modify restricted; labels non-sensitive | Gmail scopes | Matches |
| Health API assessor fees $500-4,500, 2-3 / 4-6 weeks | Google Health API app verification | Matches; page date 2026-11-04 added |
| Slack: Marketplace is the only appropriate channel for commercial distribution (2025-05-29) | API Terms of Service updates | Matches (short quote); the changelog was read, not the full terms |
| LinkedIn: Community Management limited to registered organizations | CM app review | Matches |
| LinkedIn: endpoints, 30-minute code, 60-day token, partner-only programmatic refresh | Authorization code flow | Matches |

## Read once during research, not re-fetched

All other official-page claims, including Slack rate limits, guidelines and OAuth rules; GitHub organization restrictions, registration limits and Marketplace requirements; Google verification durations, requirements and policies; LinkedIn products, rate limits, tiers and data restrictions.

## Corrected

- LinkedIn: the CM review page says a rejected app cannot re-apply and a new app is needed. Added to the guide. The same page does **not** say a first application needs a new app with no other products; that stays a low-confidence vendor claim.
- Gmail: added the Health API page date; replaced an unsourced note about project-creation restrictions with neutral advice.
- Community posts contradicting the official Gmail scope table (calling gmail.send restricted, or gmail.readonly or gmail.modify sensitive) were not used for classification.
- An older api.slack.com copy says preliminary feedback takes up to 1 week; the docs.slack.dev figure (10 business days) was used.
- LinkedIn's "no fixed timeline" statement applies to restricted APIs, so it was not applied to Community Management.

- Gmail approval wait lowered from high to medium confidence because official sources word the restricted-review duration differently.
- LinkedIn Page approval reworded: 30 days is the admin's deadline, not an expected wait.

## Conflicts left open

- Slack install bar: changelog (10 installs) vs guidelines page (unsuitable if under 10 workspaces and under 20 monthly active users). Marked medium.
- Google restricted review: "about 6 weeks" (Help FAQ, not guaranteed) vs "several weeks" (developer docs); another Help page, seen only in a search excerpt, mentions several months in some cases.

## Could not be verified

- **Not fetched:** LinkedIn Help pages a1667239 and a548360 (robots rules). LinkedIn API Terms of Use (robots rules). LinkedIn community-management-overview (client error). An earlier GitHub troubleshooting URL failed; the `/maintaining-oauth-apps/` page was used instead.
- **Search excerpts only (not opened):** LinkedIn Help a1667239, a548360 and a1665329 (app fields, Page approval, 30 days); LinkedIn API Terms; the Slack developer's four-month review story; the Google forum report; all LinkedIn blog sources (dev.to, social-api.ai, postzen.dev).
- Google web-server OAuth page was only partly read.
- **No source found:** setup time for GitHub, Slack or Gmail; approval time for GitHub organization owners, Slack workspace admins or LinkedIn Page admins; official LinkedIn Community Management review time; Gmail security assessment price; an explicit statement that any of these registrations is free.
- **General practice or inferred UI steps, not confirmed on the cited pages:** creating and storing the GitHub client secret; state/PKCE advice where a page did not mention it (including Slack state); the exact Slack app-creation clicks; Google project selection; storing Gmail tokens encrypted; HTTPS tunnel advice.
- The difficulty verdicts are our judgment, not a provider statement.
- Shape was checked with an inline script against the guide spec (keys and enum values). There is no formal JSON Schema file, and nothing was rendered in the app.
- Links were not separately tested for availability beyond the fetches and searches above.

## GitHub registration test (2026-12-05)

An agent registered a test OAuth app in a built-in browser after the user signed in. One run, one account. The observations below were relayed from that session.

**Observed**

- Form at `github.com/settings/applications/new`: Application name and Homepage URL required, description optional.
- "Redirect URIs" section: up to 10, "Add redirect URI" button, per-URI "Allow wildcard matching" (unchecked).
- "Enable Device Flow" unchecked. "Expire user access tokens" checked by default (provides a refresh_token).
- "Register application" created the app immediately ("Application created successfully"). No review or terms checkbox shown.
- The settings page showed the client ID and the owner, with a button to list in Marketplace.
- Filling in and submitting took under a couple of minutes (not precisely timed).

**Compared with the earlier guide**

| Earlier guide said | Observed | Change |
|---|---|---|
| Setup time unknown | Registration under a couple of minutes | Updated; time to a working flow still unknown |
| "Authorization callback URL" field | "Redirect URIs" section, up to 10, wildcard option per URI | Wording corrected. The 10 limit matches |
| Callback URL required | Not checked whether it can be empty | Kept as a docs claim, medium |
| No review described in docs (medium) | Created immediately, no review or terms checkbox | Now tested |
| Expiry "where enabled" | Expiry checked by default | Updated |
| Nothing on Device Flow default | Unchecked | Added |

**Not tested:** client secret generation, authorization flow, token exchange, token expiry and refresh, organization restrictions, Marketplace, cost.

## First recorded real run: Notion (2026-12-05)

The user generated a Notion guide on the deployed site and sent screenshots. The results and the follow-up check below were relayed from that session.

**Result**

- Verdict: easy. Setup estimate: 30-90 minutes.
- The citation filter removed 2 cited URLs.
- At least step 1 and one common issue (page picker access) showed "No source".

**Checked afterwards against official docs, via web search**

| Claim in the guide | Page | Result |
|---|---|---|
| Marketplace response in 5-10 business days | https://developers.notion.com/guides/get-started/marketplace-listing | Matches |
| Authorization needs no Marketplace review | https://developers.notion.com/guides/get-started/authorization | Matches |
| Installation scope "Any workspace" is permanent (step 1, shown unsourced) | https://developers.notion.com/guides/get-started/marketplace-listing | Supported, so a true claim was shown without a source |

The cause of the missing source (model omission or citation filter) was not determined.

**Not checked or not recorded:** the developer report of about 24 business days; the other claims in the guide; run duration; cost; reopening the share link.
