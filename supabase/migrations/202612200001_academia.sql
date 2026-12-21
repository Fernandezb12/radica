create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema radica_private;
revoke all on schema radica_private from public,anon,authenticated;
set search_path=radica_private,pg_catalog;
create table profiles(id uuid primary key, creator uuid not null, operation uuid not null, created timestamptz default now(), unique(creator,operation));
create table devices(profile uuid references profiles on delete cascade, actor uuid not null, handle uuid default gen_random_uuid() unique, joined timestamptz default now(), revoked timestamptz, primary key(profile,actor));
create index devices_actor on devices(actor) where revoked is null;
create table pairing(token bytea primary key, profile uuid references profiles on delete cascade, issuer uuid not null, applicant uuid, pin text, expires timestamptz not null, accepted boolean default false);
create index pairing_expiry on pairing(expires);
create table recovery(profile uuid primary key references profiles on delete cascade, verifier bytea unique not null);
create table throttles(actor uuid, scope text, bucket bigint, hits int not null,primary key(actor,scope,bucket));
create table changes(profile uuid references profiles on delete cascade, eid uuid, entity text not null check (entity ~ '^(legacy|pref:(name|avatar|theme|goal|job|sound|reduce)|runs:[0-9a-f-]{36}|(lessons|stars|reviews):[0-9]{1,5})$'), rev bigint not null check(rev between 1 and 9007199254740991),value jsonb not null,seq bigint generated always as identity,writer uuid not null, primary key(profile,eid));
create index change_cursor on changes(profile,seq);
create index by_entity on changes(profile,entity,rev desc,eid desc);
create table tombstones(id uuid primary key);
do $$declare t text;begin
foreach t in array array['profiles','devices','pairing','recovery','changes','throttles','tombstones'] loop
execute format('alter table radica_private.%I enable row level security',t);
execute format('revoke all on radica_private.%I from public,anon,authenticated',t);
end loop;end$$;
reset search_path;
create function public.radica_rpc(cmd text, args jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,radica_private,extensions
as $$
declare
u uuid:=auth.uid(); p uuid:=(args->>'profile')::uuid; token_hash bytea:=extensions.digest(coalesce(args->>'code',''),'sha256');
request pairing%rowtype; old changes%rowtype; k text; n int; item jsonb; rows_out jsonb; secret text; ok boolean; target uuid;
begin
if u is null or args is null or jsonb_typeof(args)<>'object' or octet_length(args::text)>2000000 then return '{"error":"denied"}'; end if;
if cmd in ('join','recover','delete','issue','rotate','create') then
delete from throttles where bucket<floor(extract(epoch from now())/300)-2;
insert into throttles values(u,cmd,floor(extract(epoch from now())/300),1)
on conflict(actor,scope,bucket) do update set hits=throttles.hits+1 returning hits into n;
if n>10 then return '{"error":"limit"}';end if;
end if;
if cmd='create' then
if exists(select from tombstones where id=p) or args->>'operation' is null then return '{"error":"denied"}';end if;
insert into profiles(id,creator,operation) values(p,u,(args->>'operation')::uuid) on conflict do nothing;
if found then insert into devices(profile,actor) values(p,u);
elsif not exists(select from profiles where id=p and creator=u and operation=(args->>'operation')::uuid) then return '{"error":"denied"}';end if;
end if;
if cmd in ('join','poll','status','confirm','cancel') then
select * into request from pairing where token=token_hash and expires>clock_timestamp() for update;
if not found then return '{"error":"expired"}';end if;
p:=request.profile;
if cmd='join' and request.applicant is null and request.issuer<>u then
update pairing set applicant=u,pin=upper(encode(extensions.gen_random_bytes(3),'hex')) where token=token_hash returning * into request;
end if;
if cmd in ('join','poll') then
if request.applicant is distinct from u then return '{"error":"expired"}';end if;
if request.accepted then
if not exists(select from devices where profile=p and actor=u and revoked is null) then return '{"error":"denied"}';end if;
return jsonb_build_object('profile',p,'accepted',true);
end if;
return jsonb_build_object('pin',request.pin);
end if;
if request.issuer<>u or request.accepted then return '{"error":"expired"}';end if;
end if;
if cmd='recover' then
select profile into p from recovery where verifier=token_hash for update;
if not found then return '{"error":"denied"}';end if;
perform 1 from profiles where id=p for update;
if args->>'revoke'='true' then update devices set revoked=now() where profile=p and actor<>u;end if;
delete from pairing where profile=p;
insert into devices(profile,actor) values(p,u) on conflict(profile,actor) do update set revoked=null,joined=now(),handle=gen_random_uuid();
end if;
perform 1 from profiles where id=p for update;
if not found or not exists(select from devices where profile=p and actor=u and revoked is null) then return '{"error":"denied"}';end if;
case cmd
when 'create' then return jsonb_build_object('profile',p);
when 'devices' then
return jsonb_build_object('protected',exists(select from recovery where profile=p),'devices',
(select jsonb_agg(jsonb_build_object('handle',handle,'current',actor=u,'joined',joined) order by joined) from devices where profile=p and revoked is null));
when 'revoke','leave' then
select actor into target from devices where profile=p and revoked is null and ((cmd='leave' and actor=u) or (cmd='revoke' and handle=(args->>'handle')::uuid and actor<>u));
if target is null then return '{"error":"denied"}';end if;
if cmd='leave' and not exists(select from devices where profile=p and actor<>u and revoked is null) and not exists(select from recovery where profile=p) then return '{"error":"last"}';end if;
update devices set revoked=now() where profile=p and actor=target;
delete from pairing where profile=p and (issuer=target or applicant=target);
when 'delete' then
if not exists(select from recovery where profile=p and verifier=token_hash) then return '{"error":"denied"}';end if;
insert into tombstones values(p);
delete from profiles where id=p;
when 'rotate','recover' then
secret:=upper(encode(extensions.gen_random_bytes(24),'hex'));
insert into recovery values(p,extensions.digest(secret,'sha256')) on conflict(profile) do update set verifier=excluded.verifier;
return jsonb_build_object('secret',secret,'profile',p);
when 'issue' then
delete from pairing where expires<now() or (profile=p and issuer=u and not accepted);
secret:=upper(encode(extensions.gen_random_bytes(10),'hex'));
insert into pairing(token,profile,issuer,expires) values(extensions.digest(secret,'sha256'),p,u,now()+interval '5 minutes');
return jsonb_build_object('code',secret);
when 'status' then return jsonb_build_object('pin',request.pin);
when 'cancel' then delete from pairing where token=token_hash;
when 'confirm' then
if request.applicant is null or request.pin is distinct from args->>'pin' or request.expires<=clock_timestamp() then return '{"error":"denied"}';end if;
insert into devices(profile,actor) values(p,request.applicant) on conflict(profile,actor) do update set revoked=null,handle=gen_random_uuid(),joined=now();
update pairing set accepted=true where token=token_hash;
when 'sync' then
if jsonb_typeof(args->'events')<>'array' or jsonb_array_length(args->'events')>100 then return '{"error":"limit"}';end if;
for item in select jsonb_array_elements(args->'events') loop
k:=item->>'key';
if exists(select from changes where profile=p and eid=(item->>'id')::uuid) then continue;end if;
select * into old from changes where profile=p and entity=k order by rev desc,eid desc limit 1;
if found and (k='legacy' or (k like 'runs:%' and ((old.value->>'done')::bigint>0 or old.value->>'abandoned'='true'))) then
continue;
end if;
if k like 'runs:%' and (k is distinct from 'runs:'||(item->'value'->>'rid') or jsonb_typeof(item->'value'->'answers') is distinct from 'array') then raise exception 'invalid';end if;
if old.rev is not null and (item->>'rev')::bigint<=old.rev then continue;end if;
insert into changes(profile,eid,entity,rev,value,writer) values(p,(item->>'id')::uuid,k,(item->>'rev')::bigint,item->'value',u);
end loop;
select coalesce(jsonb_agg(jsonb_build_object('id',eid,'key',entity,'value',value,'rev',rev,'seq',seq) order by seq),'[]'::jsonb) into rows_out
from (select * from changes where profile=p and seq>coalesce((args->>'cursor')::bigint,0) order by seq limit 200) batch;
return jsonb_build_object('events',rows_out,'time',floor(extract(epoch from clock_timestamp())*1000));
else return '{"error":"denied"}';
end case;
return '{"ok":true}';
end$$;
revoke all on function public.radica_rpc(text,jsonb) from public,anon;
grant execute on function public.radica_rpc(text,jsonb) to authenticated;
