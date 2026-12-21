alter table radica_private.changes drop constraint changes_entity_check;
alter table radica_private.changes add constraint changes_entity_check check(entity ~ '^(legacy|track:[a-zA-Z0-9_-]{1,60}|pref:(name|alias|volume|avatar|theme|goal|job|sound|reduce)|runs:[0-9a-f-]{36}|(lessons|stars|reviews):[0-9]{1,5})$');
create table radica_private.accounts (
profile uuid primary key references radica_private.profiles(id) on delete cascade,
alias text not null check(alias ~ '^[a-zA-Z0-9_]{3,24}$' and lower(alias) !~ '^(admin|administrator|administrador|soporte|root|radica|sistema|moderador)$'),
role text not null default 'estudiante' check(role='estudiante'),
reserved boolean not null default false,
activation bytea unique, expires timestamptz, redeemed timestamptz);
create unique index accounts_lower on radica_private.accounts(lower(alias));
alter table radica_private.accounts enable row level security;
revoke all on radica_private.accounts from public,authenticated,anon;
alter function public.radica_rpc(text,jsonb) rename to radica_core;
revoke all on function public.radica_core(text,jsonb) from public,authenticated,anon;
create function public.radica_rpc(cmd text,args jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,radica_private,extensions as $$
declare u uuid:=auth.uid(); p uuid; a text:=args->>'alias'; n int; result jsonb;
begin
if u is null then return '{"error":"denied"}'; end if;
if cmd='activate' then
insert into throttles values(u,cmd,floor(extract(epoch from now())/300),1)
on conflict(actor,scope,bucket) do update set hits=throttles.hits+1 returning hits into n;
if n>10 then return '{"error":"limit"}';end if;
update accounts set activation=null,redeemed=now() where activation=extensions.digest(args->>'code','sha256') and expires>clock_timestamp() and redeemed is null returning profile into p;
if not found then return '{"error":"denied"}';end if;
insert into devices(profile,actor) values(p,u);
return jsonb_build_object('profile',p);
end if;
if cmd='create' and a is not null then
insert into throttles values(u,'register',floor(extract(epoch from now())/300),1)
on conflict(actor,scope,bucket) do update set hits=throttles.hits+1 returning hits into n;
if n>10 then return '{"error":"limit"}';end if;
begin
result:=public.radica_core(cmd,args);
if result ? 'error' then return result;end if;
p:=(result->>'profile')::uuid;
insert into accounts(profile,alias) values(p,a) on conflict(profile) do nothing;
if not exists(select from accounts where profile=p and lower(alias)=lower(a)) then raise unique_violation;end if;
return result;
exception when unique_violation or check_violation then return '{"error":"unavailable"}';
end;
end if;
return public.radica_core(cmd,args);
end $$;
revoke all on function public.radica_rpc(text,jsonb) from public,anon;
grant execute on function public.radica_rpc(text,jsonb) to authenticated;
