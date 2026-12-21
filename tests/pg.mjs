import {postgres} from '../server/pg.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
const uuid=()=>crypto.randomUUID()
test('Privacidad, orden, idempotencia y recuperación en PostgreSQL',async()=>{
const {db,call}=await postgres()
try{
const a=uuid(),b=uuid(),c=uuid(),profile=uuid(),operation=uuid(),m={profile,operation}
assert.equal((await call(a,'create',m)).profile,profile)
assert.equal((await call(a,'create',m)).profile,profile)
assert.equal((await call(b,'create',m)).error,'denied')
for(const cmd of ['sync','devices','rotate','issue','delete','revoke'])assert.equal((await call(b,cmd,m)).error,'denied')
for(const stmt of ['select * from radica_private.devices','delete from radica_private.profiles','update radica_private.changes set rev=2','insert into radica_private.devices default values'])await assert.rejects(db.transaction(async t=>{await t.exec('set local role authenticated;'+stmt)}))
const events=[{id:uuid(),key:'pref:name',rev:1,value:'Prueba'}]
for(let i=0;i<2;i++)assert.equal((await call(a,'sync',{profile,events})).events.length,1)
let {code}=await call(a,'issue',m)
await call(a,'cancel',{code})
assert.ok((await call(c,'join',{code})).error)
code=(await call(a,'issue',m)).code
await db.exec("update radica_private.pairing set expires=now()-interval '1 second'")
assert.equal((await call(b,'join',{code})).error,'expired')
code=(await call(a,'issue',m)).code
const {pin}=await call(b,'join',{code})
assert.equal((await call(a,'status',{code})).pin,pin)
assert.ok((await call(c,'join',{code})).error)
assert.ok((await call(b,'devices',m)).error)
assert.ok((await call(a,'confirm',{code,pin})).ok)
assert.ok((await call(a,'confirm',{code,pin})).error)
assert.equal((await call(b,'poll',{code})).profile,profile)
const devices=(await call(a,'devices',m)).devices
assert.equal(devices.length,2)
await call(a,'revoke',{profile,handle:devices.find(d=>!d.current).handle})
assert.ok((await call(b,'sync',{profile,events:[]})).error)
const {secret}=await call(a,'rotate',m)
const results=await Promise.all([b,c].map(actor=>call(actor,'recover',{code:secret,revoke:true})))
assert.equal(results.filter(r=>r.secret).length,1)
assert.ok((await call(a,'devices',m)).error)
assert.ok((await call(a,'create',m)).error)
const who=results[0].secret?b:c
assert.ok((await call(who,'delete',{profile,code:secret})).error)
assert.ok((await call(who,'delete',{profile,code:results.find(r=>r.secret).secret})).ok)
assert.ok((await call(a,'create',m)).error)
}finally{await db.close()}
})
