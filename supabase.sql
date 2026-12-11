-- Run this in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  title varchar(120) not null,
  resume_data jsonb not null,
  created_at timestamptz not null default now()
);

-- The starter server uses the service-role key on the backend only.
-- Keep RLS enabled and do not expose service-role credentials to browsers.
alter table public.resumes enable row level security;
revoke all on public.resumes from anon, authenticated;

-- Verify the table exists:
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'resumes'
order by ordinal_position;