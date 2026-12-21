-- Only the authenticated device gateway may choose the device identity.
revoke execute on function public.radica_rpc(text,jsonb) from public,anon,authenticated;
alter table radica_private.accounts add column tutor_enabled boolean not null default false;
create table radica_private.setup (digest text primary key, expires timestamptz not null);
alter table radica_private.setup enable row level security;
revoke all on radica_private.setup from public, anon, authenticated;
create index if not exists device_profile on radica_private.devices(profile, actor) where revoked is null;
