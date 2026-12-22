import assert from 'node:assert/strict'
import fs from 'node:fs'
import {bank,allowed,units,dossiers5,sources} from '../bank.ts'
import {common5} from '../academy/common5.ts'
import {admin5} from '../academy/admin5.ts'
import {services5} from '../academy/services5.ts'
import {detail,install5,deepSelection,evidence,subject} from '../academy/install5.ts'
import {question42} from '../academy/options42.ts'
import {revised,difficulty} from '../academy/cases42.ts'
import {profile,stats,viewed,validate,backup,imports,intervals,reports,uid} from '../academy/model.ts'
install5(common5,admin5,services5)
const all=[],unique=new Set(), titles=new Set(),near=[],flags=[]
const compact=s=>s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g," ").trim()
const signatures=[]
for(const [id,v] of bank.entries()){
 const q=id>=300?revised[id-300]:question42(id,50)
 const d=detail(id),note=evidence(id)
 assert.equal(id,q.id)
 assert.equal(v.id,id)
 assert.ok(q.task.trim()&&units[q.unit]&&subject(id)&&difficulty(id,v.level))
 assert.ok(q.options.length===3&&q.options[0].ok&&q.options.every((x,i)=>x.ok===(i===0)&&x.label.trim()&&x.why.trim()),id)
 assert.equal(new Set(q.options.map(o=>o.label.trim().toLowerCase())).size,3,'opciones '+id)
 if(id>=315)assert.ok(d?.tip&&d?.reason&&d?.family&&d?.skill&&d?.note&&d?.title,id)
 const key=compact(note+' '+q.task)
 assert.ok(!unique.has(key),'Duplicado '+id)
 unique.add(key)
 if(dossiers5.has(id)){
  assert.equal(note,evidence(id-id%3),'nota '+id)
  if(id%3===0){assert.ok(!titles.has(note),'exp '+id);titles.add(note)}
 }
 const sig=new Set(compact(note+' '+q.task+' '+q.options[0].label).replace(/\d+/g,'#').split(' ').filter(x=>x.length>2))
 for(const [other,t] of signatures.entries()){
  if(Math.min(t.size,sig.size)<0.63*Math.max(t.size,sig.size))continue
  let overlap=0;for(const word of sig)if(t.has(word))overlap++
  const score=overlap/(t.size+sig.size-overlap)
  if(score>0.63&&(!dossiers5.has(id)||Math.floor(id/3)!==Math.floor(other/3)))near.push([other,id,+score.toFixed(2)])
 }
 signatures.push(sig)
 const sizes=q.options.map(x=>x.label.length)
 if(sizes[0]>Math.max(sizes[1],sizes[2])*1.65+12)flags.push(id)
 const ref=sources[id<=4?0:units[v.unit][5]]
 assert.ok(ref?.[1].startsWith('https://'))
 all.push({id,version:id<300?42:v.version,group:['407','470','Común'][v.route],level:v.level,unit:units[v.unit][0],family:v.family,step:'Revisar/'+id+'/<intento>',skill:subject(id),source:ref,rule:id<=4?'AGN':'Supuesto de práctica',dossier:dossiers5.has(id)?q.doc.title:null,note,task:q.task,options:q.options.map((o,i)=>({...o,key:id+'-'+i})),recommendation:d?.tip??q.options[0].why,reason:d?.reason??difficulty(id,v.level),ref:d?.ref,status:'Revisión automatizada'})
}
for(const key of ['Común','407','470','total']){
 const a=all.filter(x=>key==='total'||x.group===key)
 console.log(key,a.length,[1,2,3,4].map(n=>a.filter(x=>x.level===n).length),'familias',new Set(a.map(x=>x.family)).size)
}
console.log('Unidades',units.map(([t])=>all.filter(x=>x.unit===t).length))
console.log('Expedientes',titles.size,'Similitudes',near.length,near.slice(0,10),'Longitud',flags.length,flags.slice(0,20))
const path='output/audit5'
fs.mkdirSync(path,{recursive:true})
fs.writeFileSync(path+'/revision.json',JSON.stringify({all,near,flags},null,2))
for(const job of [0,1]){
 const p=profile(),data=p.data
 data.pref.job=job
 const ids=bank.filter(q=>allowed(q.id,job)).map(q=>q.id)
 const first=deepSelection(job,[]),second=deepSelection(job,first)
 assert.equal(first.length,15);assert.ok(second.every(id=>!first.includes(id)))
 const rid=uid()
 data.runs[rid]={rid,owner:'test',mode:'Profundo',job,ids:first,answers:first.map((_,i)=>i<2?i:-1),start:1,end:0,done:100,marks:[],order:first.map(()=>0),pos:1,sure:first.map(()=>false),offset:0,edition:50,viewed:first.slice(0,2)}
 validate(p)
 assert.equal(stats(data).rows.length,2)
 assert.equal(viewed(data).length,2)
 assert.equal(stats(data).errors.length,1)
 data.track={['archived5_'+rid]:{at:101,complete:true}}
 assert.equal(reports(data,job).length,0);assert.equal(stats(data).rows.length,0)
 assert.ok(imports(JSON.parse(backup(p)))[0].runs[rid])
 assert.deepEqual(intervals(data),[1,3,7,14,30])
 console.log(job,'disponibles',ids.length,'expertas',ids.filter(id=>bank[id].level===4).length)
}
assert.equal(all.length,1200)
assert.equal(titles.size,100)
assert.equal(all.filter(v=>v.ref?.startsWith('R5-')).length,12)