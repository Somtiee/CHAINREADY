grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.wallet_nonces,
  public.wallet_sessions,
  public.developer_profiles,
  public.developer_projects,
  public.scan_reports,
  public.public_passports
to service_role;

comment on table public.public_passports is 'Published ChainReady report metadata; server writes require validated on-chain evidence.';
