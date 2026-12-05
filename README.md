# OAuth approval guides

Enter an app name or website. An agent researches the provider's OAuth app setup and approval process and produces a shareable guide with confidence labels and sources.

Evaluation only. Copyright (c) 2026. All rights reserved. No licence is granted to use, copy, modify or distribute this code beyond evaluating this submission.

## Setup

Needs Node 22.18 or newer.

```bash
npm install
cp .env.example .env.local   # set OPENAI_API_KEY
npm run dev                  # http://localhost:3000
npm test
npm run build
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | none | Required. Server side only. |
| `OPENAI_MODEL` | `gpt-6-luna` | Must support Responses web search and structured outputs. |
| `OPENAI_REASONING_EFFORT` | `medium` | Lower it if runs hit the time limit. |
| `RATE_LIMIT_PER_HOUR` | `5` | Generations per IP. |
| `MOCK_OPENAI` | unset | `1` replays a fictional stream, no key needed. Ignored in Vercel production. |

To deploy on Vercel, import the repository and set `OPENAI_API_KEY`. The generate route sets `maxDuration = 300`. Set a spend limit on the OpenAI project, because the endpoint is public.

## How it works

1. `POST /api/generate` loads `skills/oauth-guide/SKILL.md` as the instructions and calls the Responses API with `web_search`, a strict JSON schema and streaming.
2. Searches and page reads are forwarded to the browser as newline-delimited JSON.
3. The server checks the result (`lib/evidence.ts`) and returns it.
4. The browser compresses the guide into the URL hash of `/g`.

Seed guides are `content/guides/<slug>.json`, served at `/guides/<slug>`. Invalid files are skipped with a build warning.

## Key decisions

- **Evidence rules are enforced in code, not only in the prompt.** Generated guides are always `docs_only`. A `tested` claim is downgraded. Cited URLs that this run's searches did not return or open are removed. Claims with no source become low confidence. Community claims are never high, and need two hosts to rate above low. An unsourced approval wait becomes `unknown`.
- **No database.** The guide lives in the link. The hash is not sent to the server.
- **Share links are untrusted.** They are schema-checked, only `http(s)` URLs become links, `tested` is stripped, and the page says the content can be edited.
- **One schema** (`lib/schema.ts`) drives the model's output format and validates model output, seed files and share links.
- **Default model** `gpt-6-luna`: the low-cost current model, listed with web search, structured outputs and streaming (OpenAI model page, checked 2026-12-05). Set `OPENAI_MODEL` to a stronger model if guide quality is weak.

## Interface

- Mobile-first layout: summary cards, section navigation, a step timeline and collapsible sources. Icons are from `lucide-react`; the font (Atkinson Hyperlegible Next, chosen for legibility) is self-hosted through `@fontsource`.
- Confidence tags explain themselves on hover, tap or keyboard focus. Wording lives in `lib/display.ts`.
- App logos are loaded at view time from Google's favicon service using the guide's website host, with a letter tile as fallback. No logos are stored in the repository.

## Limitations

- Viewing a guide or the home page sends the app's website host to Google's favicon service. Apps without an icon larger than 16px show the letter tile.

- Confidence checks are structural. A URL appearing in search results does not prove the page supports the claim. Two hosts do not prove two independent reports.
- URL matching can drop a real citation if the model rewrites the URL (redirects, locale paths).
- Steps and verdicts are model judgment and are not independently checked.
- Evidence rules above run on generated guides only. Seed guides are shown as written.
- The rate limit is in memory, so it is per server instance and resets on cold start. It is not a real cost control.
- No authentication on the generate endpoint.
- A run is cut off at 280 seconds. There is no resume; closing the tab loses it.
- Share links are long (a few thousand characters) and some chat tools may truncate them. They cannot be revoked and have no link preview of their own.
- Public docs only: nothing behind a login or partner portal. Social sites appear only if web search returns them.
- A true statement can show "No source": in the first real run, a step with no source was later found to be supported by an official page. Whether the model omitted the citation or the filter removed it was not determined. "No source" means unconfirmed here, not false.
- Live generation has had one recorded real run (see below), so quality, run time and cost are not characterised.

## Verification

The GitHub seed guide is `partly_tested`: only app registration was tried, by an agent in a browser on 2026-12-05 (the user signed in). Client secret, authorization flow, token exchange, organization restrictions and Marketplace were not tested. The other three seed guides are `docs_only`: setup not attempted. See [VERIFICATION.md](VERIFICATION.md) for what was re-checked, corrected and left open. The citation-filtering rules apply to live-generated guides, not to the seed guides.

First recorded real run: a Notion guide generated on the deployed site on 2026-12-05. It completed; the citation filter removed 2 cited URLs and left some items unsourced. Run duration, cost and share-link reopening were not recorded. Details are in [VERIFICATION.md](VERIFICATION.md).
