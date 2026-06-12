# AIFreshWire

Latest AI news, verified fast.

AIFreshWire tracks model releases, AI company moves, research papers, tools, funding, and policy shifts, then ranks what matters with source-bound intelligence, Signal Scores, and Confidence Scores.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## News Refresh

```bash
npm run news:refresh
```

The refresh command calls the secured ingestion route at `/api/ingest`. Configure `AIFRESHWIRE_BASE_URL`, `CRON_SECRET` or `INGEST_SECRET`, and Supabase keys in `.env.local`.

## Verification

```bash
npm run lint
npm run build
```
