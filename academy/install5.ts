import {bank,dossiers5,allowed,units} from '../bank.ts'
import {revised} from './cases42.ts'
import type {Item5} from './item5.ts'
const meta=new Map<number,Item5>()
export function detail(id:number){return meta.get(id)}
export function install5(common:Item5[],admin:Item5[],services:Item5[]){
 if(bank.length!==300)return
 for(const q of revised){
 const {id}=q
 dossiers5.add(id)
 bank.push({...q,route:2,level:id%3?4:3,version:42,review:'21/12/2026',family:'exp'+Math.floor(id/3),source:-1})
 }
 const groups=[common,admin,services]
 const counts=[135,75,75]
 for(const dossier of [true,false]){
 groups.forEach((items,i)=>{
 const block=dossier?items.slice(0,counts[i]):items.slice(counts[i])
 block.forEach((v,k)=>{
 const id=bank.length
 const {task,unit,options,level,family,title,note}=v
 const transfer=!dossier&&k%7===4
 if(dossier)dossiers5.add(id)
 meta.set(id,v)
 const q={task,unit,id,transfer,options,doc:{title,note,unit}}
 revised.push(q)
 bank.push({...q,level,route:[2,0,1][i],version:50,source:-1,review:'21/12/2026',family})
 })
 })
 }
}
export const subject=(id:number)=>detail(id)?.skill??(id>=300?revised[id-300].doc.title:units[bank[id].unit][0])
export const evidence=(id:number)=>id>=300?revised[id-300].doc.note:''
export function deepSelection(job:number,seen:number[]){
 const all=[...dossiers5].filter(id=>id%3===0&&allowed(id,job))
 const time=(id:number)=>Math.max(...[0,1,2].map(i=>seen.lastIndexOf(id+i)))
 const recent=new Map(all.map(id=>[id,time(id)]))
 const ordered=all.sort((a,b)=>recent.get(a)!-recent.get(b)!)
 const chosen:number[]=[]
 for(const first of ordered){
 if(recent.get(first)!<0&&!chosen.some(i=>bank[i].unit===bank[first].unit))chosen.push(first)
 if(chosen.length===5)break
 }
 return [...new Set([...chosen,...ordered])].slice(0,5).flatMap(id=>[id,id+1,id+2])
}
export function similar(id:number,job:number,seen:number[]){
 const q=bank[id],items=bank.filter(v=>allowed(v.id,job)&&v.id!==id&&!v.transfer&&v.unit===q.unit&&!seen.includes(v.id)&&(!dossiers5.has(id)||Math.floor(v.id/3)!==Math.floor(id/3)))
 return items.find(v=>v.family===q.family||detail(id)&&subject(v.id)===subject(id))??items.find(v=>v.level===q.level)??items[0]
}