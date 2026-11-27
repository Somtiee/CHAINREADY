create table if not exists public.public_passports (
  identifier text primary key check (char_length(identifier) <= 250),
  owner_address text not null check (owner_address ~ '^0x[0-9a-f]{40}$'),
  network text not null check (network in ('mainnet','testnet')),
  publisher text not null check (publisher ~ '^0x[0-9a-f]{40}$'),
  project_id text not null, release_id text not null,
  project_name text not null check (char_length(project_name) between 2 and 80),
  release_version text not null check (char_length(release_version) between 1 and 100),
  report_hash text not null, publication_tx_hash text not null,
  report jsonb not null, score integer not null check (score between 0 and 100),
  evidence_coverage integer not null check (evidence_coverage between 0 and 100),
  recommendation text not null, revoked boolean not null default false,
  published_at timestamptz not null, updated_at timestamptz not null default now()
);
create index if not exists public_passports_directory_idx on public.public_passports(network, revoked, published_at desc);
alter table public.public_passports enable row level security;
grant select on public.public_passports to anon, authenticated;
revoke insert, update, delete on public.public_passports from anon, authenticated;
create policy "public passports are readable" on public.public_passports for select to anon, authenticated using (true);
