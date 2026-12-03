# DocShare

Small admin app for uploading HTML documentation and publishing stable share URLs. Uploaded pages render inside a sandboxed iframe without scripts, same-origin privileges, forms or popups.

## Requirements

- Bun 1.4+
- Node.js 20+
- Supabase project with email/password auth
- Vercel Blob read/write token

## Local setup

1. `bun install`
2. Copy `.env.example` to `.env.local`; fill in Supabase URL, publishable key, secret key, Blob token, app URL, and `ADMIN_EMAILS`.
3. Apply `supabase/migrations/001_documents.sql` in Supabase SQL Editor or via Supabase CLI.
4. Create the administrator user in Supabase Auth; enable email/password sign-in. Disable public sign-up after setup.
5. `bun run dev`

`ADMIN_EMAILS` is a comma-separated allowlist. Use Supabase's `sb_publishable_…` key as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and keep the `sb_secret_…` key as `SUPABASE_SECRET_KEY`. Keep both `SUPABASE_SECRET_KEY` and `BLOB_READ_WRITE_TOKEN` server-only; never prefix them with `NEXT_PUBLIC_`.

## Commands

- `bun run dev` — local development
- `bun run lint` — ESLint
- `bun run typecheck` — TypeScript
- `bun run build` — production build

## Vercel deployment

Import the repository into Vercel. Add the environment variables from `.env.example` to the project, set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS URL, run the Supabase migration, then deploy. Set Blob storage token from Vercel Blob settings.

## Security and limitations

- Dashboard and mutations verify the Supabase session and administrator allowlist server-side.
- Viewer HTML is fetched server-side and served with a restrictive CSP `sandbox`, then embedded in a sandboxed iframe. Scripts, forms, downloads, popups and top navigation are disabled; some source documents may not behave as intended.
- Blob objects are public to anyone who obtains their storage URL. The document slug is a bearer-link identifier, not access control. Do not upload sensitive content.
- Deletion removes metadata before Blob data; on storage cleanup failure the URL stops resolving, but the orphaned Blob needs manual cleanup.
- MVP has no automated login/upload rate limiting, quotas, file replacement, automated tests, or pagination. Enforce provider-level limits before broader deployment.
- Metadata operations use Supabase's official JS client. The Supabase secret key must only be set in server environment variables.
