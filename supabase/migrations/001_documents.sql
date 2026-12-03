create extension if not exists pgcrypto;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 200),
  description text check (description is null or char_length(description) <= 1000),
  original_filename text not null,
  storage_key text not null unique,
  storage_url text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 5242880),
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  visibility text not null default 'unlisted' check (visibility in ('public', 'unlisted')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists documents_created_at_idx on public.documents(created_at desc);
create index if not exists documents_title_idx on public.documents(title);
create index if not exists documents_slug_idx on public.documents(slug);

alter table public.documents enable row level security;
-- All reads/writes use the server-only Supabase secret key. No public table policies.
