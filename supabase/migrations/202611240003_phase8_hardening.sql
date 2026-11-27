alter table public.public_passports
  add constraint public_passports_owner_publisher_match check (owner_address = publisher) not valid,
  add constraint public_passports_project_id_format check (project_id ~ '^0x[0-9a-f]{64}$') not valid,
  add constraint public_passports_release_id_format check (release_id ~ '^0x[0-9a-f]{64}$') not valid,
  add constraint public_passports_report_hash_format check (report_hash ~ '^0x[0-9a-f]{64}$') not valid,
  add constraint public_passports_tx_hash_format check (publication_tx_hash ~ '^0x[0-9a-f]{64}$') not valid,
  add constraint public_passports_recommendation_value check (recommendation in ('ready','review','not-ready','incomplete')) not valid;

alter table public.public_passports validate constraint public_passports_owner_publisher_match;
alter table public.public_passports validate constraint public_passports_project_id_format;
alter table public.public_passports validate constraint public_passports_release_id_format;
alter table public.public_passports validate constraint public_passports_report_hash_format;
alter table public.public_passports validate constraint public_passports_tx_hash_format;
alter table public.public_passports validate constraint public_passports_recommendation_value;

revoke insert, update, delete, truncate, references, trigger on public.public_passports from anon, authenticated;
