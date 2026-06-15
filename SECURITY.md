# Security Policy

Security reports are welcome. Please do not disclose vulnerabilities publicly until they have been reviewed and patched.

## Supported Versions

The `master` branch is the active development branch and the only branch currently receiving security fixes.

## Reporting a Vulnerability

Preferred reporting path:

1. Use GitHub private vulnerability reporting or a GitHub Security Advisory if available for this repository.
2. Include a clear description, affected route or file, reproduction steps, expected impact, and any logs or screenshots that help verify the issue.
3. Do not include secrets, production credentials, private user data, or destructive proof-of-concept payloads.

If private reporting is unavailable, open a public issue with only a minimal description and request a private maintainer contact. Do not publish exploit details in the public issue.

## What To Report

Please report issues such as:

- Authentication or authorization bypasses.
- Exposure of service role keys, API keys, cron secrets, or admin credentials.
- Ingestion endpoints that can be triggered without the required bearer secret.
- Supabase row-level security or data access weaknesses.
- Server-side request forgery, command injection, path traversal, or open redirects.
- Stored or reflected cross-site scripting.
- Sensitive data leakage in logs, error messages, or public routes.
- Rate-limit bypasses on abuse-prone API routes.

## Security Design Notes

- Admin routes require Supabase authentication and an allowlisted admin account.
- Cron and ingestion routes require `CRON_SECRET` or `INGEST_SECRET`.
- Service role and provider credentials must stay server-side.
- CSP reporting is handled through the app proxy.
- Security headers are configured in `next.config.ts`.
- Public article and search pages should never require privileged credentials.

## Maintainer Response

The project aims to acknowledge credible reports quickly, triage impact, patch confirmed issues, and credit reporters when appropriate. Response timing may vary because this is an open-source project without a dedicated security operations team.
