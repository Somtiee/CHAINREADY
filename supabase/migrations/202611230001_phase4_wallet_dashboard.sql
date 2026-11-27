create extension if not exists pgcrypto;

create table if not exists public.wallet_nonces (
  id uuid primary key default gen_random_uuid(), owner_address text not null check (owner_address ~ '^0x[0-9a-f]{40}$'),
  nonce_hash text not null unique, message text not null, chain_id integer not null check (chain_id in (1983, 1990)),
  expires_at timestamptz not null, consumed_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.wallet_sessions (
  id uuid primary key default gen_random_uuid(), token_hash text not null unique,
  owner_address text not null check (owner_address ~ '^0x[0-9a-f]{40}$'), expires_at timestamptz not null,
  revoked_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.developer_profiles (
  owner_address text primary key check (owner_address ~ '^0x[0-9a-f]{40}$'), display_name text check (char_length(display_name) <= 80),
  qie_id text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.developer_projects (
  id uuid primary key default gen_random_uuid(), owner_address text not null check (owner_address ~ '^0x[0-9a-f]{40}$'),
  name text not null check (char_length(name) between 2 and 80), description text not null default '' check (char_length(description) <= 500),
  network text not null check (network in ('mainnet','testnet')), contract_address text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.scan_reports (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.developer_projects(id) on delete cascade,
  owner_address text not null check (owner_address ~ '^0x[0-9a-f]{40}$'), report_kind text not null,
  score integer check (score between 0 and 100), report jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists developer_projects_owner_idx on public.developer_projects(owner_address, updated_at desc);
create index if not exists scan_reports_owner_idx on public.scan_reports(owner_address, created_at desc);
create index if not exists scan_reports_project_idx on public.scan_reports(project_id, created_at desc);
create index if not exists wallet_sessions_owner_idx on public.wallet_sessions(owner_address, expires_at);

alter table public.wallet_nonces enable row level security;
alter table public.wallet_sessions enable row level security;
alter table public.developer_profiles enable row level security;
alter table public.developer_projects enable row level security;
alter table public.scan_reports enable row level security;
revoke all on public.wallet_nonces, public.wallet_sessions from anon, authenticated;
revoke all on public.developer_profiles, public.developer_projects, public.scan_reports from anon;
grant select, insert, update, delete on public.developer_profiles, public.developer_projects, public.scan_reports to authenticated;

create policy "profile owner select" on public.developer_profiles for select to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "profile owner insert" on public.developer_profiles for insert to authenticated with check ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "profile owner update" on public.developer_profiles for update to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address) with check ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "profile owner delete" on public.developer_profiles for delete to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "project owner select" on public.developer_projects for select to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "project owner insert" on public.developer_projects for insert to authenticated with check ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "project owner update" on public.developer_projects for update to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address) with check ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "project owner delete" on public.developer_projects for delete to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "report owner select" on public.scan_reports for select to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);
create policy "report owner insert" on public.scan_reports for insert to authenticated with check ((select auth.jwt()->>'wallet_address') = owner_address and exists (select 1 from public.developer_projects p where p.id = project_id and p.owner_address = (select auth.jwt()->>'wallet_address')));
create policy "report owner delete" on public.scan_reports for delete to authenticated using ((select auth.jwt()->>'wallet_address') = owner_address);

create or replace function public.consume_wallet_nonce(p_nonce_hash text, p_owner_address text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare changed integer;
begin
  update public.wallet_nonces set consumed_at = now()
  where nonce_hash = p_nonce_hash and owner_address = p_owner_address and consumed_at is null and expires_at > now();
  get diagnostics changed = row_count;
  return changed = 1;
end; $$;
revoke all on function public.consume_wallet_nonce(text,text) from public, anon, authenticated;
grant execute on function public.consume_wallet_nonce(text,text) to service_role;

