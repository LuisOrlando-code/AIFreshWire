# AIFreshWire

Latest AI news, verified fast.

AIFreshWire is an open-source intelligence layer for tracking fast-moving AI developments with source-bound scoring, confidence metadata, and automated ingestion workflows. It is not just an AI news website: it is a system for collecting, normalizing, scoring, and publishing high-signal AI news with evidence attached.

Live demo: [https://www.aifreshwire.com](https://www.aifreshwire.com)

## What AIFreshWire Does

AIFreshWire tracks AI model releases, company moves, research papers, tools, funding, policy shifts, and infrastructure signals. The application ingests news from multiple source types, maps each item into a normalized article model, and ranks coverage using:

- Signal Score: how strategically important the story appears to be.
- Source Confidence: how strong and direct the source evidence is.
- AI Relevance Score: how closely the item matches AI-specific news intent.
- Source metadata: provider, source type, freshness, confidence, and related entities.

The public product gives readers a fast briefing layer. The admin product supports ingestion QA, source health review, editorial workflows, draft generation, and manual social distribution.

## Why It Matters

AI news moves faster than most editorial systems can track. Readers need more than a feed of headlines; they need to know what changed, why it matters, and how much confidence to place in the source.

AIFreshWire is designed around that problem:

- Source-bound coverage instead of unsourced summaries.
- Confidence metadata instead of vague "breaking" labels.
- Entity tracking for models, companies, policy, infrastructure, and research.
- Automated ingestion with human-reviewable QA surfaces.
- Public pages that turn the pipeline into searchable AI intelligence.

## Screenshots

Desktop:

![AIFreshWire desktop homepage](public/screenshots/aifreshwire-home-desktop.png)

Mobile:

![AIFreshWire mobile homepage](public/screenshots/aifreshwire-home-mobile.png)

## Architecture

This repository is a Next.js App Router application backed by Supabase/Postgres.

Core pieces:

- `src/app`: public routes, admin routes, API routes, metadata, robots, and sitemap.
- `src/components`: UI, layout, content sections, admin tooling, forms, cards, and dashboards.
- `src/lib/data`: article fetching, ingestion orchestration, Supabase persistence, fallback data, and trend helpers.
- `src/lib/ingest`: provider registry and ingestion provider wiring.
- `src/lib/signal`: relevance scoring, source evidence, entity roles, category intent, and intelligence copy.
- `src/lib/api`: external provider adapters, RSS parsing, rate limiting, and source-specific fetchers.
- `src/lib/ai`: server-side AI drafting and OpenRouter integration.
- `supabase/migrations`: database schema, search, ingestion hardening, editorial pipeline, monetization, and observability migrations.
- `.github/workflows/scheduled-ingest.yml`: scheduled production ingestion trigger.

Primary stack:

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase/Postgres
- Upstash Redis rate limiting
- Vercel deployment

## Ingestion Pipeline

The ingestion flow is built to keep public news output tied to sources and operational checks.

1. Provider adapters fetch AI-relevant items from RSS feeds, official sources, APIs, and curated providers.
2. Raw items are normalized into the shared article shape.
3. The signal layer scores AI relevance, source quality, category intent, and evidence strength.
4. Supabase persistence stores article records, source metadata, entities, scores, and pipeline state.
5. Admin QA pages expose source health, feed quality, blog drafts, social queue output, and ingestion controls.
6. Public pages render the highest-signal stories, topic pages, search, company pages, model pages, and briefings.

Refresh command:

```bash
npm run news:refresh
```

The refresh script calls the secured ingestion route at `/api/ingest`. Configure `AIFRESHWIRE_BASE_URL`, `CRON_SECRET` or `INGEST_SECRET`, and Supabase keys in `.env.local`.

Production ingestion is scheduled from Supabase `pg_cron` every 15 minutes. GitHub Actions also includes a scheduled ingestion workflow, and Vercel runs `/api/cron/ingest` as a deployment-level safety net.

## Security Model

AIFreshWire treats ingestion, admin access, and server-side provider keys as privileged surfaces.

- Admin routes require Supabase authentication and an allowlisted admin email.
- Ingestion and editorial cron routes require a bearer secret.
- Supabase service-role access is kept server-side.
- OpenRouter and provider API keys are server-side only.
- Public Supabase reads use anon credentials where appropriate.
- API routes use validation, rate limiting where relevant, and fail-closed behavior for missing secrets.
- Security headers are configured in `next.config.ts` and CSP reporting is handled through `src/proxy.ts`.
- Vulnerability reporting is documented in [SECURITY.md](SECURITY.md).

Do not commit `.env.local`, Supabase service role keys, provider API keys, cron secrets, or admin credentials.

## Local Development

Install dependencies:

```bash
npm install
```

Create an environment file:

```bash
cp .env.local.example .env.local
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

See [.env.local.example](.env.local.example) for the full list. Important groups include:

- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- Ingestion: `INGEST_SECRET`, `CRON_SECRET`, `AIFRESHWIRE_BASE_URL`
- News providers: `NEWS_API_KEY`, `GNEWS_API_KEY`, `CURRENTS_API_KEY`, `GUARDIAN_API_KEY`
- Optional AI enrichment: `OPENAI_API_KEY`, OpenRouter model settings used by server-side draft tooling
- Optional social publishing: X/Twitter API credentials

## Verification

Run the available checks before opening a pull request:

```bash
npm run lint
npm run build
```

There is not yet a full automated test suite. For UI or ingestion changes, include manual verification notes in the pull request.

## Roadmap

- Add automated tests for scoring, provider normalization, and API route security.
- Add richer ingestion observability and source health history.
- Expand entity intelligence for companies, models, policy bodies, research labs, and infrastructure providers.
- Improve contributor-friendly local Supabase setup documentation.
- Add issue templates and a public project board.
- Add more screenshots and architecture diagrams.
- Continue hardening admin workflows, cron paths, and API boundaries.

## How Contributors Can Help

Useful contribution areas:

- Add or improve source adapters for high-quality AI news sources.
- Improve scoring logic in `src/lib/signal`.
- Add tests for ingestion, scoring, normalization, and API route auth.
- Improve accessibility, responsive behavior, and public page performance.
- Strengthen docs for local development, Supabase setup, and deployment.
- Review security-sensitive paths and report vulnerabilities privately.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

MIT. See [LICENSE](LICENSE).
