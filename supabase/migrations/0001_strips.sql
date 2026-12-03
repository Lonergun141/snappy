-- Strips: one row per two-person photo strip.
-- The host shoots first (left column), the guest finishes it later (right column).
create table if not exists public.strips (
  id            text primary key,
  status        text not null default 'waiting' check (status in ('waiting', 'complete')),
  filter        text not null default 'mono' check (filter in ('mono', 'color')),
  host_frames   text[] not null,
  guest_frames  text[],
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create index if not exists strips_created_at_idx on public.strips (created_at desc);

-- All access goes through the app's server routes with the service role.
-- RLS on with no policies = the public anon key can read or write nothing here.
alter table public.strips enable row level security;

-- Public bucket for frame JPEGs. Paths contain the unguessable strip id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('frames', 'frames', true, 2097152, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
