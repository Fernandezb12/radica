alter function public.radica_rpc(text,jsonb) rename to radica_access;
revoke all on function public.radica_access(text,jsonb) from public,anon,authenticated;
create function public.radica_rpc(cmd text,args jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,radica_private,extensions as $$
declare u uuid:=auth.uid(); p uuid; result jsonb;
begin
if u is null then return '{"error":"denied"}';end if;
if cmd='leave' and exists(select from accounts where profile=(args->>'profile')::uuid and verifier is not null) then
 p:=(args->>'profile')::uuid;
 update devices set revoked=now() where profile=p and actor=u and revoked is null;
 if not found then return '{"error":"denied"}';end if;
 delete from pairing where profile=p and (issuer=u or applicant=u);
 return '{"ok":true}';
end if;
result:=public.radica_access(cmd,args);
if cmd='password' and result ? 'profile' then
 p:=(result->>'profile')::uuid;
 update devices set revoked=now() where profile=p and actor<>u and revoked is null;
 delete from pairing where profile=p;
 update accounts set activation=null where profile=p;
end if;
return result;
end $$;
revoke all on function public.radica_rpc(text,jsonb) from public,anon,authenticated;