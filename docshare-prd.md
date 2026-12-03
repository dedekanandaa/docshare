# PRD: DocShare — HTML Documentation Sharing Platform

## 1. Overview

**Product name:** DocShare (working name)  
**Product type:** Lightweight web application for hosting and sharing HTML documentation  
**Hosting:** Vercel  
**Primary goal:** Let an authenticated administrator upload an HTML documentation file and publish it at a shareable URL, without requiring a separate deployment or repository.

### Problem

Technical documentation and reports are often generated as standalone HTML files. Sharing these files as attachments is inconvenient: recipients must download and open them, links are difficult to manage, and hosting each document independently is unnecessary overhead.

### Solution

A simple dashboard to upload, organize, preview, publish, and delete HTML files. Each published document has a stable URL that anyone with the link can open, subject to its visibility settings.

### Product principles

- Keep the product intentionally small and easy to maintain.
- HTML files should be rendered as HTML—not converted or re-authored.
- Prioritize safe hosting of untrusted HTML.
- Make upload and sharing a short workflow.
- Use managed services compatible with Vercel; do not depend on local runtime filesystem persistence.

---

## 2. Goals and Non-goals

### Goals

1. Upload `.html` and `.htm` documents through a web dashboard.
2. Persist uploaded files in object/blob storage.
3. Persist metadata in a database.
4. Generate a shareable document URL.
5. Render the uploaded document in a browser.
6. Allow an administrator to search, preview, rename, update, and delete documents.
7. Support public and unlisted documents in the MVP.
8. Deploy using Vercel.

### Non-goals for MVP

- WYSIWYG documentation editor.
- Markdown authoring or conversion.
- PDF generation/conversion.
- Collaborative editing.
- Multi-tenant organizations or teams.
- Detailed analytics, tracking, or visitor identity.
- Custom domains per document.
- Version history or rollback.
- Password-protected documents.
- Scheduled expiration.
- Uploading arbitrary ZIP bundles or resolving external assets automatically.
- Guaranteed compatibility with every HTML feature or script.

---

## 3. Target Users and Use Cases

### Primary user

An administrator/developer who has an HTML report or documentation file and wants to share it with teammates, stakeholders, or other recipients.

### Use cases

- Share load-testing reports.
- Share API or integration documentation.
- Share architecture/technical reports.
- Share generated HTML dashboards.
- Share troubleshooting or upgrade guides.
- Preview an uploaded file before publishing it.

---

## 4. MVP Scope and Requirements

### 4.1 Authentication and access

- Admin dashboard requires authentication.
- MVP may have a single administrator account or allow a small allowlist of authenticated users.
- Public document viewing must not require authentication.
- Upload, update, visibility changes, and deletion must be authorized server-side.
- Do not expose storage credentials or database service-role keys to the browser.
- Unlisted documents are accessible to anyone possessing their URL; they are not indexed or listed publicly.
- Public and unlisted visibility are equivalent for access in MVP; visibility mainly controls discoverability. If true access control is needed, private/password access is a future feature.

### 4.2 Dashboard

Route: `/dashboard`

Requirements:

- Show a list/table of documents.
- Show title, original filename, created/uploaded date, file size, and visibility.
- Search by title and filename.
- Provide actions: Preview, Copy link, Edit metadata, Replace file (optional MVP; preferred if simple), Delete.
- Show empty state with an upload CTA.
- Show loading, error, and success states.
- Pagination is not required for MVP; use a reasonable query limit and add pagination if list size grows.

### 4.3 Upload

- Upload `.html` or `.htm` only.
- Maximum file size: **5 MB**, configurable.
- Drag-and-drop and file-picker upload.
- Display filename and file size before upload.
- Title defaults to the HTML `<title>` when safely extractable, otherwise filename without extension.
- Allow title editing before submission.
- Optional short description.
- Visibility selector: Public / Unlisted.
- Show upload progress where supported.
- Prevent duplicate submission while upload is in progress.
- On failure, show actionable error and allow retry.
- Validate file type and size on both client and server. Client validation is only UX; server validation is authoritative.
- Reject empty files and files that do not appear to be HTML.
- Do not trust the extension, MIME type, or client-provided title.

### 4.4 Document metadata

Fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | UUID | Yes | Internal primary key |
| `slug` | string | Yes | Unique, stable public identifier |
| `title` | string | Yes | Display title |
| `description` | text | No | Optional summary |
| `original_filename` | string | Yes | Sanitized display value |
| `storage_key` | string | Yes | Object/blob key; not necessarily public |
| `storage_url` | string | Yes | URL returned by storage provider, if applicable |
| `file_size_bytes` | integer | Yes | Size |
| `content_sha256` | string | Yes | Integrity/dedup aid |
| `visibility` | enum | Yes | `public` or `unlisted` |
| `created_by` | user ID | Yes | Admin identity |
| `created_at` | timestamp | Yes | Creation time |
| `updated_at` | timestamp | Yes | Last update |
| `published_at` | timestamp | No | Publish time, if used |

Use UUIDs or sufficiently random identifiers for public URLs. Do not use sequential IDs as share identifiers.

### 4.5 Document viewer

Route: `/docs/[slug]`

- Resolve slug and metadata.
- If missing, show a branded 404.
- Render document in an isolated viewer.
- Preserve document HTML, inline CSS, and relative references as much as possible.
- Provide a minimal shell with document title and optional description.
- Offer “Open original” or “Download HTML” only if implemented safely and clearly.
- Viewer should be responsive.
- Viewer should not share the dashboard's JavaScript context, cookies, local storage, or origin privileges with uploaded content.
- Do not execute uploaded HTML directly in the same origin as the dashboard.

**Recommended MVP rendering approach:** Serve uploaded HTML from a separate origin (a dedicated storage origin or a separate domain/subdomain) and/or render it inside a sandboxed iframe. Prefer a separate origin for defense in depth. The dashboard and API should remain on the application origin.

If using an iframe sandbox:
- Start with restrictive sandbox attributes.
- `allow-scripts` may be added if documentation requires JavaScript.
- Do not add `allow-same-origin` by default.
- Avoid allowing forms, popups, top navigation, downloads, or other permissions unless an explicit use case requires them.
- Document compatibility tradeoffs: scripts may not work, and some HTML features may be restricted.

### 4.6 Sharing

- Copy public/unlisted URL to clipboard.
- URL should be stable unless administrator explicitly changes slug.
- Show share link after successful upload.
- Unlisted documents should not appear in search engines or public listings.
- Apply `noindex, nofollow` to unlisted viewer pages and ensure they are not listed in sitemap.
- For public pages, indexing behavior can be configurable; MVP default is no indexing to avoid accidentally publishing internal docs to search engines.

### 4.7 Edit and delete

- Rename title and description.
- Change visibility.
- Optional slug editing; if allowed, show warning that changing it invalidates old links.
- Delete requires confirmation.
- Delete metadata and storage object. Handle partial failures and report them; avoid orphaning files.
- If deleting the storage object fails, record/log enough information for cleanup.

### 4.8 Error and empty states

Provide user-friendly messages for:

- Unsupported format.
- File too large.
- Invalid/empty HTML.
- Upload/storage failure.
- Metadata persistence failure.
- Document not found.
- Unauthorized admin operation.
- Rate limit exceeded.
- Failed deletion.
- Network interruption.

---

## 5. Proposed Technology Stack

Use current stable versions compatible with Vercel at implementation time. Pin package versions and follow official documentation.

- **Next.js** (App Router, TypeScript)
- **Vercel** hosting and deployment
- **Vercel Blob** for HTML object storage
- **Supabase PostgreSQL** for document metadata
- **Supabase Auth** (or a secure, minimal admin auth implementation) for dashboard access
- **Tailwind CSS**
- **shadcn/ui** for UI primitives
- **Zod** for server-side input validation
- Optional: React Hook Form for upload/edit forms

### Architectural guidance

- Use server-side handlers/actions for authenticated mutations.
- Use a direct-to-Blob upload flow only if it can enforce size/type and authorization safely. Otherwise route through a server handler within platform limits.
- Keep storage and database access behind a small service layer.
- Avoid coupling UI components to database schemas.
- Use environment variables for secrets.
- Never commit `.env` files.
- Ensure the chosen Blob access mode supports the intended public/unlisted document behavior. Public blob URLs may be discoverable if leaked; the application slug is the share identifier, not a security boundary.

---

## 6. Architecture

### Components

1. **Web UI**
   - Dashboard, upload form, document management, viewer shell.
2. **Authentication**
   - Admin sign-in and server-side authorization.
3. **Document service**
   - Validate, upload, create metadata, update, delete, resolve share URLs.
4. **Storage**
   - Vercel Blob stores the HTML payload.
5. **Database**
   - PostgreSQL stores metadata and storage reference.
6. **Viewer**
   - Isolated rendering of stored HTML.

### Upload flow

1. Admin authenticates.
2. Browser selects HTML file.
3. Client performs basic file-size/extension checks.
4. Server verifies user session and authorization.
5. Server validates file type/size/content.
6. Compute checksum and derive title if not supplied.
7. Upload file to Blob with a random storage key.
8. Insert metadata into database.
9. If database insertion fails, attempt to delete the newly uploaded blob.
10. Return document details and share URL.
11. Dashboard displays success and Copy Link action.

### View flow

1. Visitor requests `/docs/[slug]`.
2. Server queries document metadata.
3. If document is missing or unavailable, return 404.
4. Apply visibility and cache rules.
5. Render viewer shell and isolated HTML content.
6. Apply safe headers and isolation strategy.
7. Do not expose admin API or privileged data.

### Delete flow

1. Admin requests deletion.
2. Server verifies session and ownership/authorization.
3. Delete metadata or mark deletion pending according to chosen consistency strategy.
4. Delete Blob object.
5. Confirm successful deletion or surface a partial-failure state.
6. Ensure deleted document no longer resolves.

---

## 7. Data Model and Database

Suggested SQL (adapt to Supabase conventions):

```sql
create table documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  original_filename text not null,
  storage_key text not null unique,
  storage_url text not null,
  file_size_bytes bigint not null,
  content_sha256 text not null,
  visibility text not null default 'unlisted'
    check (visibility in ('public', 'unlisted')),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index documents_created_at_idx on documents(created_at desc);
create index documents_title_idx on documents(title);
create index documents_slug_idx on documents(slug);
```

- Enable Row Level Security (RLS) if using Supabase.
- Public visitor access should be narrowly scoped to published document metadata by slug.
- Admin operations must be protected.
- Prefer server-side database access for privileged actions.
- Never expose the Supabase service-role key to the client.
- Define a migration rather than manually relying on dashboard-only schema changes.

---

## 8. Routes and API Contract

The following is a suggested contract; implementation may use Server Actions where appropriate, but keep behavior equivalent and document it.

### Pages

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing/redirect to sign-in or dashboard |
| `/login` | Public | Admin login |
| `/dashboard` | Admin | Document list |
| `/dashboard/upload` | Admin | Upload |
| `/dashboard/docs/[id]` | Admin | Edit metadata |
| `/docs/[slug]` | Public/unlisted | Viewer |

### API routes (if using route handlers)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/documents` | List/search admin documents |
| `POST` | `/api/documents` | Upload and create document |
| `GET` | `/api/documents/[id]` | Get admin document metadata |
| `PATCH` | `/api/documents/[id]` | Update title/description/visibility |
| `DELETE` | `/api/documents/[id]` | Delete document |
| `GET` | `/api/public-documents/[slug]` | Public-safe metadata lookup, if needed |

All admin endpoints must authenticate and authorize on the server. Public endpoints must return only fields necessary for viewing.

---

## 9. Security Requirements

Treat every uploaded HTML document as **untrusted content**.

### Critical controls

1. **Origin isolation**
   - Best: serve document HTML from a separate origin/domain without dashboard cookies.
   - Do not serve untrusted HTML from the same origin where admin sessions or privileged APIs live.
2. **Sandboxing**
   - If iframe-based rendering is used, sandbox it.
   - Start with no permissions and enable only necessary features.
   - Avoid `allow-same-origin` combined with `allow-scripts` for content on the app's origin.
3. **Authentication**
   - Protect all admin pages and mutations.
   - Verify authorization server-side on every mutation.
4. **Upload validation**
   - Enforce size limit server-side.
   - Validate extension and inspect content.
   - Reject malformed or empty files.
   - Sanitize filename for display/storage.
   - Do not use uploaded filename as storage path.
5. **Secrets**
   - Keep credentials server-only.
   - Do not expose privileged storage/database tokens to client bundles.
6. **Abuse controls**
   - Rate-limit upload and login attempts.
   - Limit upload count or storage quota for the admin account.
7. **Headers**
   - Set appropriate security headers on app pages.
   - Viewer headers must be designed to support document content without weakening the dashboard.
   - Avoid serving uploaded files as inline HTML from the dashboard origin.
8. **Privacy**
   - Avoid analytics and tracking scripts in MVP.
   - Unlisted links are bearer links; anyone with the link can access them.
9. **Content Security Policy**
   - Apply a restrictive CSP to dashboard pages.
   - Viewer CSP must be compatible with the supported HTML feature set and must not be used as the sole security boundary.

### Security review acceptance

- Uploaded HTML cannot access dashboard cookies/local storage.
- Uploaded content cannot navigate the top-level application by default.
- Uploaded content cannot access admin APIs using ambient credentials.
- Admin endpoints reject unauthenticated requests.
- No secret is present in client-side bundles.
- Public/unlisted viewer exposes no admin metadata beyond necessary fields.

---

## 10. UI/UX Requirements

### Design direction

- Minimal, modern, developer-oriented.
- Responsive, usable on desktop and mobile.
- Neutral color palette, clear hierarchy, restrained decoration.
- Dashboard should prioritize document list and upload action.
- Consistent spacing and typography.
- Accessible keyboard navigation, labels, focus indicators, and contrast.

### Dashboard layout

- Sidebar or compact navigation: Documents, Settings (settings can be placeholder or omitted).
- Header: page title, search, Upload Documentation button.
- Main table/list columns:
  - Title
  - Filename
  - Uploaded date
  - Size
  - Visibility
  - Actions
- Empty state: brief explanation and upload CTA.
- Upload dialog/page:
  - Drop zone
  - File selection
  - Title
  - Description
  - Visibility
  - Upload button
  - Progress and validation feedback

### Viewer layout

- Minimal title/header.
- Main document content takes available width/height.
- Avoid unnecessary navigation or dashboard elements.
- Clear error page for missing documents.
- Optional download link with safe content disposition.

---

## 11. Non-functional Requirements

- **Performance:** dashboard should load quickly for a modest collection (up to 500 documents).
- **Availability:** rely on managed hosting/storage/database services.
- **Scalability:** object storage rather than database storage for HTML payload.
- **Reliability:** handle storage/database partial failures.
- **Maintainability:** typed code, clear service boundaries, tests, migrations.
- **Accessibility:** target WCAG 2.1 AA basics.
- **Responsive:** support current mobile and desktop browsers.
- **Observability:** server logs for upload/delete failures; no document contents or secrets in logs.
- **Cost:** MVP should fit low-usage/free or inexpensive service tiers where possible, but verify current provider limits/pricing before deployment.

---

## 12. Acceptance Criteria

### Authentication

- [ ] Anonymous user cannot access dashboard.
- [ ] Anonymous user cannot upload, update, or delete documents.
- [ ] Authenticated admin can perform all management actions.
- [ ] Session is handled securely.

### Upload

- [ ] Admin can upload a valid HTML file under 5 MB.
- [ ] Oversized, unsupported, and empty files are rejected.
- [ ] Title is extracted from HTML when possible and editable.
- [ ] Upload results in a database record and stored file.
- [ ] Failures do not leave unmanaged orphan files where cleanup is possible.
- [ ] Success page/action shows share URL.

### Sharing and viewer

- [ ] Shared URL opens without login when document is public/unlisted.
- [ ] HTML and inline CSS render.
- [ ] Viewer is isolated from application origin privileges.
- [ ] Missing slug returns 404.
- [ ] Unlisted document is not shown in public listing or sitemap.
- [ ] Copy link works.

### Management

- [ ] Admin can search documents.
- [ ] Admin can rename and edit description.
- [ ] Admin can change visibility.
- [ ] Admin can delete with confirmation.
- [ ] Deleted document URL no longer works.
- [ ] Dashboard reflects changes.

### Deployment

- [ ] Production deployment succeeds on Vercel.
- [ ] Required environment variables are documented.
- [ ] Database migration is documented and repeatable.
- [ ] Storage and auth configured in production.
- [ ] No secrets committed.

---

## 13. Testing Strategy

### Unit tests

- File validation.
- Filename sanitization.
- Title extraction.
- Slug generation and uniqueness.
- Visibility validation.
- Document service behavior.

### Integration tests

- Upload → blob + metadata.
- Metadata insertion failure cleanup.
- Update metadata.
- Delete document and blob.
- Public lookup by slug.
- Unauthorized mutation.

### End-to-end tests

- Admin login.
- Upload HTML file.
- Verify dashboard entry.
- Copy/open shared URL.
- Confirm rendered content.
- Update title.
- Delete and verify 404.

### Security tests

- Upload script payload and verify isolation.
- Attempt unauthorized API calls.
- Attempt path traversal in filenames.
- Attempt unsupported MIME/extension.
- Test oversized upload.
- Verify cookies and storage secrets are not accessible to viewer.
- Test top-level navigation restrictions.

---

## 14. Environment Variables

Document all required variables in `.env.example`, including (names are illustrative; confirm with selected SDKs):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

BLOB_READ_WRITE_TOKEN=

NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional, if using an allowlist:
ADMIN_EMAILS=
```

Do not expose service-role or Blob write tokens as `NEXT_PUBLIC_*`.

---

## 15. Implementation Plan

### Phase 0 — Project setup

- Create Next.js App Router project with TypeScript.
- Configure Tailwind and shadcn/ui.
- Add linting, formatting, and tests.
- Create deployment skeleton.
- Add `.env.example` and README.

### Phase 1 — Auth and dashboard shell

- Configure authentication.
- Implement protected dashboard.
- Create empty state and responsive document list.
- Add server-side authorization helpers.

### Phase 2 — Storage and upload

- Configure Vercel Blob.
- Implement server-side validation.
- Upload file and persist metadata.
- Implement cleanup on partial failure.
- Add upload UI and success share-link state.

### Phase 3 — Viewer and sharing

- Implement slug lookup.
- Implement isolated viewer.
- Configure safe content serving/rendering.
- Implement copy-link and 404 behavior.
- Configure noindex behavior.

### Phase 4 — Management

- Search.
- Rename and description editing.
- Visibility update.
- Delete with cleanup.
- Optional file replacement.

### Phase 5 — Quality and deployment

- Unit, integration, and E2E tests.
- Security review.
- Production environment configuration.
- Vercel deployment.
- Documentation for operating the app.

---

## 16. AI Agent Implementation Instructions

When implementing this PRD:

1. Inspect the repository before making changes. If it is empty, initialize the project.
2. Implement the MVP only; do not add speculative features.
3. Make decisions consistent with Vercel deployment and managed storage.
4. Use the latest stable, mutually compatible dependencies at implementation time; verify official docs for APIs that may have changed.
5. Keep TypeScript strict and avoid `any` unless justified.
6. Validate all user input server-side.
7. Treat HTML uploads as hostile and prioritize origin isolation.
8. Never expose secrets to client code.
9. Add migrations, tests, and `.env.example`.
10. Do not claim tests or deployment succeeded unless actually executed.
11. Run lint, type checking, and tests; report failures and limitations honestly.
12. If a requirement cannot be safely implemented with the chosen provider, explain the tradeoff and propose the safest alternative before weakening security.
13. Update README with local setup, environment variables, migrations, storage configuration, test commands, and Vercel deployment instructions.
14. Provide a final report containing:
    - Implemented features
    - Architecture and important decisions
    - Files changed
    - Environment variables/setup steps
    - Tests and their actual results
    - Remaining issues and security limitations

---

## 17. MVP Definition of Done

The MVP is complete when an administrator can log in, upload an HTML documentation file, publish it as a public or unlisted share link, open it in a browser with the content isolated from the admin application, manage its metadata, and delete it—with the application deployed on Vercel and setup documented.
