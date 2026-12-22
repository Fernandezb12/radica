import {useState} from 'react'
import {bank,units,allowed,select} from '../bank'
import {change} from './controller'
import {stats,intervals,viewed,reports} from './model'
import {detail,subject,evidence,similar} from './install5'
import {difficulty} from './cases42'
import {question42} from './options42'
import type {Props} from './Pages'
import {BookOpenCheck,Lightbulb,ArrowRight} from 'lucide-react'
import './learn5.css'

export function Notebook({p,go,launch}:Props){
 const d=p.data,s=stats(d),j=d.pref.job,history=reports(d,j),days=intervals(d)
 const list=s.latest.flatMap(h=>{
 const r=history.find(r=>r.done===h.time&&r.ids.includes(h.id))
 if(!r)return []
 const idx=r.ids.indexOf(h.id),miss=!s.right(h),doubt=r.confidence?.[idx]==='baja'
 if(!miss&&!doubt)return []
 const count=s.rows.filter(x=>x.id===h.id&&!s.right(x)).length
 return [{h,r,count,rank:miss?(h.sure?0:count>1?1:2):3}]
 }).sort((a,b)=>a.rank-b.rank||b.count-a.count||b.h.time-a.h.time)
 return <section className="panel note5">
 <small><BookOpenCheck/> Repaso personal</small>
 <h2>Cuaderno de errores</h2>
 <p>{list.length?list.length+(list.length===1?' decisión':' decisiones')+' por revisar. Empieza por los errores con seguridad alta.':'Aquí verás tus errores y los aciertos que marcaste con confianza baja.'} Los días de descanso no restan puntos.</p>
 {list.map(({h,r,count,rank})=>{
 const q=question42(h.id,r.edition),choice=q.options[h.answer],next=similar(h.id,j,viewed(d))
 return <details key={h.id}>
 <summary>{subject(h.id)} · {['Confianza alta','Error repetido','Por corregir','Acierto con duda'][rank]}{count>1?' · '+count+' errores':''}</summary>
 {evidence(h.id)&&<p>{evidence(h.id)}</p>}<h3>{q.task}</h3>
 <p>Elegiste <b>{choice.label}</b>. {choice.why}</p>
 <div className="hint5"><Lightbulb/><span>{detail(h.id)?.tip??q.options[0].why}</span></div>
 <div className="row">
 <button onClick={()=>go('Revisar/'+h.id+'/'+r.rid)}>Ver ejemplo resuelto</button>
 <button onClick={()=>launch('Repaso',[h.id])}>Repasar ahora</button>
 {next&&<button onClick={()=>launch('Práctica',[next.id])}>Caso nuevo</button>}
 </div></details>})}
 <details><summary>Intervalos de repaso · {days.join(' · ')} días</summary>
 <p>Tras un error o al usar una pista vuelves al primer intervalo. Cada nuevo acierto sin ayuda amplía el plazo.</p>
 <div className="row">{days.map((n,i)=><label key={i}>Paso {i+1}
 <select aria-label={'Días del paso '+(i+1)} value={n} onChange={e=>{const duration=+e.target.value;change(p,t=>{t.track??={};t.track['interval'+i]={at:Date.now(),duration}})}}>
 {Array.from({length:60},(_,k)=>k+1).filter(x=>(!i||x>days[i-1])&&(i===4||x<days[i+1])).map(x=><option key={x} value={x}>{x} d</option>)}</select></label>)}</div></details>
 </section>
}
export function Focus5({p,launch}:Props){
 const [level,L]=useState(0),[topic,T]=useState(-1),[skill,S]=useState(''),[repeat,R]=useState(false)
 const d=p.data,j=d.pref.job,seen=viewed(d)
 const all=bank.filter(q=>allowed(q.id,j)&&!q.transfer)
 const scope=all.filter(q=>(!level||q.level===level)&&(topic<0||q.unit===topic))
 const matching=scope.filter(q=>!skill||subject(q.id)===skill)
 const fresh=matching.filter(q=>!seen.includes(q.id)),items=repeat?matching:fresh
 return <details className="focus5"><summary>Filtrar por módulo, dificultad y habilidad</summary>
 <div className="row">
 <select aria-label="Módulo de práctica" value={topic} onChange={e=>{T(+e.target.value);S('')}}>
 <option value={-1}>Todos los módulos</option>{[...new Set(all.map(q=>q.unit))].map(u=><option key={u} value={u}>{units[u][0]}</option>)}</select>
 <select aria-label="Dificultad" value={level} onChange={e=>{L(+e.target.value);S('')}}><option value={0}>Todos los niveles</option>{[1,2,3,4].map(n=><option value={n} key={n}>{difficulty(0,n)}</option>)}</select>
 <select aria-label="Habilidad de práctica" value={skill} onChange={e=>S(e.target.value)}><option value="">Todas las habilidades</option>
 {[...new Set(scope.map(q=>subject(q.id)))].sort().map(v=><option key={v}>{v}</option>)}</select></div>
 <p>{fresh.length?fresh.length+' decisiones inéditas.':'Sin inéditas en este filtro. Cambia el módulo o permite el repaso.'} La reserva de transferencia queda aparte.</p>
 <div className="row"><label><input type="checkbox" checked={repeat} onChange={e=>R(e.target.checked)}/> Incluir vistas</label>
 <button disabled={!items.length} onClick={()=>launch('Práctica',select(items.map(q=>q.id),5,seen))}>Practicar {Math.min(5,items.length)} <ArrowRight/></button></div>
 </details>
}