# Contributing to AIFreshWire

Thanks for considering a contribution. AIFreshWire is an open-source intelligence layer for AI news, source scoring, ingestion workflows, and confidence-aware publishing.

## Good First Contributions

Useful starting points:

- Improve README, setup docs, diagrams, and screenshots.
- Add tests for signal scoring, provider normalization, and API auth boundaries.
- Improve accessibility and responsive behavior on public pages.
- Add high-quality source adapters for AI news, research, policy, or official company updates.
- Improve source evidence, category intent, and entity extraction logic.
- Tighten security around admin routes, cron routes, and Supabase access.

## Local Setup

Install dependencies:

```bash
npm install
```

Create an environment file:

```bash
cp .env.local.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Some features require Supabase credentials and provider API keys. Public UI work can usually be developed with fallback data or limited local configuration.

## Development Commands

```bash
npm run dev
npm run lint
npm run build
npm run news:refresh
```

Use npm. Do not switch package managers or commit an additional lockfile.

## Pull Request Guidelines

Before opening a pull request:

- Keep changes focused on one problem.
- Do not commit secrets, `.env.local`, generated caches, or unrelated screenshots.
- Run `npm run lint` and `npm run build`.
- Include screenshots for UI changes.
- Include manual verification notes for admin, ingestion, or social workflow changes.
- Document any new environment variables in `.env.local.example` and README.
- Avoid fake data, fake sources, fake benchmarks, fake logos, or unsupported claims.

## Code Style

- Follow the existing TypeScript, React, and Next.js App Router patterns.
- Keep server-only logic out of client components.
- Validate external input at route boundaries.
- Keep Supabase service role usage server-side only.
- Prefer small focused modules over broad rewrites.
- Do not introduce heavy dependencies without clear justification.

## Security Contributions

Do not open public pull requests containing exploit details for unpatched vulnerabilities. Follow [SECURITY.md](SECURITY.md) for private reporting.

## Documentation Contributions

Documentation should be specific to the current repository. Avoid generic marketing language, invented traction metrics, unsupported security claims, or instructions that have not been verified locally.
