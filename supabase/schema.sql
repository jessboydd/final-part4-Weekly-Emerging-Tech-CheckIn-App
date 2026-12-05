-- Byte Curious: weekly check-in table
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.

create table if not exists public.checkins (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),   -- submission time, recorded automatically
  name            text not null check (char_length(name) between 1 and 200),
  team            text not null check (char_length(team) between 1 and 200),
  accomplishments text not null check (char_length(accomplishments) between 1 and 5000),
  goals           text not null check (char_length(goals) between 1 and 5000),
  blockers        text not null check (char_length(blockers) between 1 and 5000),
  no_new_tools    boolean not null default false,       -- "Nothing new on the menu this week"
  -- tools: [{ "name", "description", "link", "rating" (1-5), "notes" }]
  tools           jsonb not null default '[]'::jsonb check (jsonb_typeof(tools) = 'array')
);

-- Row Level Security: anyone with the app can submit and read check-ins,
-- but nobody can edit or delete them through the public key.
alter table public.checkins enable row level security;

drop policy if exists "Anyone can read check-ins" on public.checkins;
create policy "Anyone can read check-ins"
  on public.checkins for select to anon, authenticated using (true);

drop policy if exists "Anyone can submit a check-in" on public.checkins;
create policy "Anyone can submit a check-in"
  on public.checkins for insert to anon, authenticated with check (true);

-- Newer Supabase projects do not grant table access to the public (anon) role automatically.
-- Read + insert only: editing and deleting stay blocked.
grant select, insert on public.checkins to anon, authenticated;
