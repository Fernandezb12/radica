alter table radica_private.accounts add column verifier text;
alter function public.radica_rpc(text,jsonb) rename to radica_devices;
revoke all on function public.radica_devices(text,jsonb) from public,authenticated,anon;
create function public.radica_rpc(cmd text,args jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,radica_private,extensions as $$
declare u uuid:=auth.uid(); p uuid; a text:=lower(trim(args->>'alias')); pw text:=args->>'password'; hash text; n int; result jsonb;
begin
if u is null then return '{"error":"denied"}'; end if;
if cmd not in ('login','register','password') then
  return public.radica_devices(cmd,args);
end if;
if a is null or a !~ '^[a-z0-9_]{3,24}$' or pw is null or length(pw)<8 or octet_length(pw)>72 then return '{"error":"denied"}';end if;
insert into throttles values(u,'auth',floor(extract(epoch from now())/300),1)
on conflict(actor,scope,bucket) do update set hits=throttles.hits+1 returning hits into n;
if n>10 then return '{"error":"limit"}';end if;
if cmd='register' then
 if length(pw)<12 then return '{"error":"denied"}';end if;
 result:=public.radica_devices('create',args-'password');
 if result ? 'error' then return result;end if;
 p:=(result->>'profile')::uuid;
 update accounts set verifier=extensions.crypt(pw,extensions.gen_salt('bf',10))
 where profile=p and lower(alias)=a and not reserved and verifier is null
 and exists(select from profiles where id=p and creator=u);
 if not found then return '{"error":"denied"}';end if;
 return result;
end if;
select profile,verifier into p,hash from accounts where lower(alias)=a;
if p is null or hash is null then return '{"error":"denied"}';end if;
insert into throttles values(p,'password',floor(extract(epoch from now())/300),1)
on conflict(actor,scope,bucket) do update set hits=throttles.hits+1 returning hits into n;
if n>12 then return '{"error":"limit"}';end if;
if extensions.crypt(pw,hash) is distinct from hash then return '{"error":"denied"}';end if;
if cmd='password' then
 if coalesce(length(args->>'next'),0)<12 or octet_length(args->>'next')>72 or pw=args->>'next' then return '{"error":"denied"}';end if;
 update accounts set verifier=extensions.crypt(args->>'next',extensions.gen_salt('bf',10)) where profile=p;
end if;
insert into devices(profile,actor) values(p,u) on conflict(profile,actor) do update set revoked=null;
return jsonb_build_object('profile',p);
end $$;
revoke all on function public.radica_rpc(text,jsonb) from public,anon;
grant execute on function public.radica_rpc(text,jsonb) to authenticated;
