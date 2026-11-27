create table if not exists public.chainready_rate_limits (
  bucket_key text primary key check (bucket_key ~ '^[0-9a-f]{64}$'),
  request_count integer not null check (request_count > 0),
  reset_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.chainready_rate_limits enable row level security;
revoke all on public.chainready_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.chainready_rate_limits to service_role;

create or replace function public.consume_chainready_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
) returns table (allowed boolean, remaining integer, reset_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
  current_reset timestamptz;
begin
  if p_bucket_key !~ '^[0-9a-f]{64}$' or p_limit < 1 or p_limit > 1000 or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit input';
  end if;

  insert into public.chainready_rate_limits as buckets (bucket_key, request_count, reset_at, updated_at)
  values (p_bucket_key, 1, now() + make_interval(secs => p_window_seconds), now())
  on conflict (bucket_key) do update
    set request_count = case when buckets.reset_at <= now() then 1 else buckets.request_count + 1 end,
        reset_at = case when buckets.reset_at <= now() then now() + make_interval(secs => p_window_seconds) else buckets.reset_at end,
        updated_at = now()
  returning buckets.request_count, buckets.reset_at into current_count, current_reset;

  return query select current_count <= p_limit, greatest(0, p_limit - current_count), current_reset;
end;
$$;

revoke all on function public.consume_chainready_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_chainready_rate_limit(text, integer, integer) to service_role;

comment on table public.chainready_rate_limits is 'HMAC-keyed global API rate-limit buckets; raw client identifiers are never stored.';
