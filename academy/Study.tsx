import { JobIntro } from "./JobIntro";
import { Gateway, lessons4 } from "./Aula.tsx";
import { Art } from "./Visual.tsx";
import { useState, type ReactNode } from "react";
import {
  Inbox,
  FolderOpen,
  MessagesSquare,
  Package,
  Send,
  Handshake,
  Search,
  PenLine,
  Table2,
  Building2,
  Target,
  ArrowRight,
  Map,
  List,
} from "lucide-react";
import { bank, pool, units } from "../bank.ts";
import { Demo } from "../tutor/Demos.tsx";
import { Lab } from "../lab.tsx";
import { Figure } from "../turn.tsx";
import { change } from "./controller.ts";
import {detail,subject,similar} from "./install5";import {question42} from "./options42";import {editionCases} from "./cases42";import { viewed,stats } from "./model.ts";
import { lessons, cards } from "./material.ts";
import { Source, Explanation } from "./Activity.tsx";
import type { Props } from "./Pages.tsx";
const icons = [
  Inbox,
  FolderOpen,
  MessagesSquare,
  Package,
  Send,
  Handshake,
  Search,
  PenLine,
  Table2,
  Building2,
  Target,
];
export const topics = (j: number) => [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  ...(j ? [9, 10] : [7, 8]),
];
export function Road({ p, go }: Props) {
  const [list, L] = useState(false),
    d = p.data,
    j = d.pref.job,
    s = stats(d);
  return (
    <>
      <div className="spread">
        <h1>Mi ruta</h1>
        <div className="row">
          <button aria-pressed={!list} onClick={() => L(false)}>
            <Map /> Mapa
          </button>
          <button aria-pressed={list} onClick={() => L(true)}>
            <List /> Lista
          </button>
        </div>
      </div>
      <JobIntro key={p.data.pref.job} p={p} expanded />
      <p>
        Elige cualquier estación. Conservas tus aprendizajes comunes al cambiar
        de cargo. Cada caso aporta XP una sola vez.
      </p>
      <Gateway p={p} go={go} />
      <div className={list ? "road list" : "road illustrated4"}>
        {topics(j).map((t, k) => {
          const Icon = icons[t],
            block = lessons.filter((l) => l.unit === t),
            done = block.filter((l) => d.lessons[l.id] === 5).length;
          const state =
            s.state(t) === "Disponible" && block.some((l) => d.lessons[l.id])
              ? "En progreso"
              : s.state(t);
          return (
            <section className="stop" key={t}>
              <i>
                {list ? <Icon /> : <Art id={lessons4[t].figura} size={76} />}
              </i>
              <div className="panel">
                <small>
                  {k < 7 ? "Tronco común" : "Tu especialidad"} · {k + 1} de 9
                </small>
                <div className="spread">
                  <h2>{units[t][0]}</h2>
                  <span className="tag">{state}</span>
                </div>
                <p>{units[t][1]}</p>
                <button onClick={() => go("Aula/" + lessons4[t].id)}>
                  Teoría y práctica →
                </button>
                <div className="spread">
                  <span>
                    {done} de {block.length} lecciones · 5 min cada una
                  </span>
                  <button
                    onClick={() =>
                      go(
                        "Lección/" +
                          (block.find((l) => d.lessons[l.id] !== 5) ?? block[0])
                            .id,
                      )
                    }
                  >
                    {done === block.length
                      ? "Repasar"
                      : state === "Disponible"
                        ? "Comenzar"
                        : "Continuar"}{" "}
                    <ArrowRight />
                  </button>
                </div>
                <details>
                  <summary>Elegir lección</summary>
                  {block.map((l) => (
                    <button
                      className="option"
                      key={l.id}
                      onClick={() => go("Lección/" + l.id)}
                    >
                      {d.lessons[l.id] === 5 ? "✓ " : ""}
                      {l.title}
                    </button>
                  ))}
                </details>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
export function Review({
  p,go,id,back,launch
}: Props & { id: number; back: string }) {
 const run=p.data.runs[back],idx=run?.ids.indexOf(id)
 const [pick,choose]=useState(-1)
 if(p.data.track?.["archived5_"+back]?.complete||!run||idx<0||!bank[id]||(!run.done && run.answers[idx]<0))return <button onClick={()=>go("Progreso")}>Volver a progreso</button>
 const q=id>=300?editionCases(run.edition)[id-300]:question42(id,run.edition),option=q.options[run.answers[idx]],step=detail(id)
 const next=similar(id,run.job,[...viewed(p.data),...run.ids])
 const channels=id===301 && (run.edition??0)>=42
 return <section className="panel editor">
 <small>{units[q.unit][0]} · Paso {idx+1} de tu intento</small>
 <h1>{channels?'Contrasta los dos ingresos':subject(id)}</h1>
 {id>=300&&<p>{editionCases(run.edition)[id-300].doc.note}</p>}
 {channels&&<div className="compare5">
 <div><b>09:02 · Físico</b><p>Dirección original</p><mark>Plano recibido</mark></div>
 <div><b>09:04 · Correo</b><p><mark>Dirección corregida sin validar</mark></p>Plano ausente. Sin constancia de que se anunciara de nuevo.</div></div>}
 <h2>{q.task}</h2>
 {option&&<p>Elegiste <b>{option.label}</b>. {option.why}</p>}
 <div className="hint5"><div><b>Cómo resolverlo</b><p>{step?.tip??(channels?'Contrasta el canal y la hora, separa adjuntos anunciados de recibidos y valida la dirección antes de reemplazarla.':q.options[0].label)}</p>
 {q.options[0].label} · {q.options[0].why}</div></div>
 {step&&<p>Qué entrenas · {step.reason}</p>}
 {channels&&<section><h3>Prueba con otro canal</h3><p>El portal anuncia una factura y un acta. Solo llega la factura. Un mensaje por chat pide enviar todo a un nuevo buzón. La guía exige verificar los cambios por una vía registrada.</p>
 {['Confirmar ambos anexos y cambiar el buzón','Registrar la factura, señalar el acta pendiente y validar el nuevo destino'].map((s,i)=><button key={s} className="option" aria-pressed={pick===i} onClick={()=>choose(i)}>{s}</button>)}
 {pick>=0&&<p role="status">{pick?'Correcto. Separaste lo recibido de lo anunciado y protegiste el destino.':'Revisa el acta. Que aparezca en la lista no acredita su recepción.'}</p>}</section>}
 <Source unit={q.unit} id={q.id}/>
 <div className="row">
 <button className="primary" onClick={()=>{go("Actividad/"+back);setTimeout(()=>{const el=document.getElementById("decision-"+idx);if(el instanceof HTMLDetailsElement){el.open=true;el.querySelector('summary')?.focus();el.scrollIntoView({block:'center'})}},100)}}>Volver al intento</button>
 {next&&run.done&&<button onClick={()=>launch("Práctica",[next.id])}>Practicar un caso nuevo</button>}</div>
 </section>
}
export function Lesson({ p, id, go, launch }: Props & { id: number }) {
  const l = lessons[id],
    j = p.data.pref.job;
  if (!l || !topics(j).includes(l.unit))
    return <button onClick={() => go("Ruta")}>Volver a mi ruta</button>;
  return <Steps p={p} id={id} go={go} launch={launch} />;
}
function Steps({ p, id, go, launch }: Props & { id: number }) {
  const l = lessons[id],
    t = l.unit,
    j = p.data.pref.job;
  const [step, S] = useState(
      p.data.lessons[id] === 3 ? 2 : (p.data.lessons[id] ?? 0) % 5,
    ),
    [a, A] = useState(-1);
  const seen = viewed(p.data),
    list = pool(j).filter((q) => q.unit === t);
  const match = [
    0, 1, 2, 64, 5, 82, 6, 88, 9, 10, 11, 104, 13, 14, 15, 122, 17, 18, 19, 21,
    22, 23, 25, 26, 27, 31, 34, 35, 30, 38, 39, 40, 43, 45, 46, 49, 50, 53, 55,
    56,
  ];
  const offset = lessons.filter((x) => x.unit === t && x.id < id).length;
  const q = bank[match[id]];
  const trans = list.filter((q) => q.transfer),
    target = trans.find(q=>!seen.includes(q.id))??trans[offset % trans.length];
  function move(n: number) {
    S(n);
    change(p, (d) => (d.lessons[id] = Math.max(d.lessons[id] ?? 0, n)));
    window.scrollTo(0, 0);
  }
  return (
    <>
      <button className="plain" onClick={() => go("Ruta")}>
        ← Mi ruta · {units[t][0]}
      </button>
      <h1>{l.title}</h1>
      <div className="steps">
        {["Objetivo", "Ejemplo", "Reto", "Explicación", "Transferencia"].map(
          (v, i) => (
            <span aria-current={step === i ? "step" : undefined} key={v}>
              {i + 1} · {v}
            </span>
          ),
        )}
      </div>
      <div className="split">
        <aside>
          <small>5 min · {units[t][0]}</small>
          <h2>{l.goal}</h2>
          <Figure unit={t} />
          <Source unit={t} />
          <button onClick={() => go("Biblioteca")}>Biblioteca</button>
        </aside>
        <section className="sheet">
          {step === 0 ? (
            <>
              <h2>{l.prompt}</h2>
              <p>
                Piensa en una respuesta. En el siguiente paso podrás
                contrastarla con un caso resuelto.
              </p>
            </>
          ) : step === 1 ? (
            <>
              <Art id={lessons4[t].figura} size={110} />
              <h2>Ejemplo resuelto</h2>
              <p>{l.example}</p>
              <Demo unit={t} job={j} />
              <details>
                <summary>Explícalo con otro ejemplo</summary>
                <p>{units[t][4]}</p>
              </details>
            </>
          ) : step === 2 ? (
            <>
              <small>Práctica sin puntaje</small>
              <h2>{q.task}</h2>
              {[0, 1, 2].map((i) => {
                const n = (i + id + 1) % 3;
                return (
                  <button
                    className="option"
                    key={n}
                    aria-pressed={a === n}
                    onClick={() => A(n)}
                  >
                    {"ABC"[i]} · {q.options[n].label}
                  </button>
                );
              })}
            </>
          ) : step === 3 ? (
            <>
              <h2>{l.answer}</h2>
              <Explanation id={q.id} a={a} offset={(id + 1) % 3} />
            </>
          ) : (
            <>
              <h2>Aplica lo aprendido</h2>
              <p>
                Prueba una situación{" "}
                {seen.includes(target.id) ? "de repaso (agotaste los inéditos del módulo)" : "distinta"} sin
                ayudas. El resultado se registra cuando entregas.
              </p>
              <button
                className="primary"
                onClick={() => {
                  launch("Transferencia", [target.id], 0, id);
                }}
              >
                Resolver caso <ArrowRight />
              </button>
            </>
          )}
          <div className="row">
            {step > 0 && (
              <button onClick={() => move(step - 1)}>Anterior</button>
            )}
            {step < 4 && (
              <button
                className="primary"
                disabled={step === 2 && a === -1}
                onClick={() => move(step + 1)}
              >
                {step === 2 ? "Comprobar" : "Siguiente"}
                <ArrowRight />
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
export function Cards({ p, go }: Props) {
  const [visible, V] = useState(false),
    [position, P] = useState(0),
    [only, O] = useState(false);
  const d = p.data,
    available = cards.filter((c) => topics(d.pref.job).includes(c.unit)),
    due = available.filter((c) => (d.reviews[c.id]?.due ?? 0) <= Date.now()),
    deck = only ? due : available,
    c = deck[position % deck.length];
  const [custom, setCustom] = useState(0);
  function rate(good: boolean) {
    const level = good ? Math.min(5, (d.reviews[c.id]?.level ?? 0) + 1) : 0;
    change(
      p,
      (d) =>
        (d.reviews[c.id] = {
          level,
          due:
            Date.now() +
            (good && custom ? custom : [1, 1, 3, 7, 14,30][level]) * 86400000,
        }),
    );
    setCustom(0);
    V(false);
    if (!only) P(position + 1);
  }
  return (
    <>
      <div className="spread">
        <h1>Tarjetas de memoria</h1>
        <button
          onClick={() => {
            O(!only);
            P(0);
            V(false);
          }}
        >
          {only ? "Ver todas" : "Pendientes · " + due.length}
        </button>
      </div>
      <section className="panel editor card">
        {c ? (
          <>
            <small>
              {units[c.unit][0]} · {(position % deck.length) + 1} de{" "}
              {deck.length}
            </small>
            <h2>{c.front}</h2>
            {!visible ? (
              <button className="primary" onClick={() => V(true)}>
                Revelar respuesta
              </button>
            ) : (
              <>
                <p className="flow">{c.back}</p>
                <p>¿Lo recordaste sin mirar?</p>
                <label>
                  Si lo recordé, volver en
                  <select
                    value={custom}
                    onChange={(e) => setCustom(+e.target.value)}
                  >
                    <option value={0}>
                      Automático ·{" "}
                      {[1, 3, 7, 14,30][Math.min(4, d.reviews[c.id]?.level ?? 0)]}{" "}
                      d
                    </option>
                    {[1, 3, 7, 14].map((n) => (
                      <option value={n} key={n}>
                        {n} {n === 1 ? "día" : "días"}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="row">
                  <button onClick={() => rate(false)}>Repasar mañana</button>
                  <button onClick={() => rate(true)}>Lo recordé</button>
                </div>
              </>
            )}
          </>
        ) : (
          <p>Ya terminaste los repasos pendientes.</p>
        )}
      </section>
    </>
  );
}
const scenes =
  `0|Recepción por dos canales|Una carta llegó en físico y una copia por correo. El protocolo exige cotejar ambas antes de decidir si son duplicados.|Comparar referencia y anexos|Conservas diferencias relevantes.|Descartar el correo por asunto|Podrías perder una actualización.
1|Préstamo de expediente|Una carpeta sale por dos horas. El registro pide custodio y retorno previsto.|Anotar ambos antes de salir|Podrás rastrear la devolución.|Registrar solo la caja|Falta saber quién responde.
2|Atención accesible|La persona pide instrucciones escritas y hay un formato legible autorizado.|Entregar la guía y comprobar comprensión|Puede consultarla de nuevo.|Repetir más rápido la explicación|La barrera persiste.
3|Devolución parcial|Un kit vuelve con piezas faltantes. Solo se registran piezas recibidas.|Separar recibidas y pendientes|El saldo refleja lo disponible.|Ingresar el kit entero|Prometerías piezas inexistentes.
4|Cambio de sede|El destino cambia por aviso oficial. Exigen modificar la planilla antes del despacho.|Actualizar la planilla|La ruta queda trazable.|Avisar solo verbalmente|El relevo usará la sede antigua.
5|Relevo urgente|El plan exige que el relevo confirme recepción antes de cerrar el turno.|Solicitar confirmación|El caso tiene responsable.|Dar por hecho el relevo|Queda una tarea sin confirmar.
6|Oferta en revisión|Dos fichas tienen el mismo código y distintos grados. Se busca grado 04.|Filtrar también por grado|Se delimitan requisitos.|Unir las dos fichas|Mezclarías perfiles.
7|Memoria de reunión|Debes dejar constancia de acuerdos, asistentes y responsables de una sesión.|Preparar el acta|Los compromisos se pueden consultar.|Difundir una invitación|La invitación no documenta decisiones.
7|Corrección de envío|Un destinatario nuevo reemplaza al anterior en la instrucción aprobada.|Cotejar encabezado y sobre|Los dos apuntan al mismo lugar.|Editar solo el sobre|El texto puede saludar a otra persona.
8|Informe público|El soporte pide cifras por área sin registros personales.|Preparar un recuento agregado|El informe evita exponer la base.|Compartir una pestaña oculta|El archivo conserva datos personales.
8|Rescate de identificadores|El origen usa códigos con ceros a la izquierda y la vista previa los pierde.|Importar como texto|Se mantiene la identificación.|Convertir a número|Los ceros se perderían.
9|Inscripción tardía|Solo coordinación autoriza un ingreso fuera de lista.|Pedir validación|Se respeta el control de acceso.|Aceptar el aval de otro visitante|No tiene esa atribución.
9|Traslado de jornada|Una sede inaccesible debe sustituirse por otra con rampa y 30 cupos.|Confirmar acceso y aforo|La alternativa sirve a todo el grupo.|Elegir solo por tamaño|La barrera de entrada puede continuar.
10|Indicador semanal|La ficha mide entregas a tiempo sobre realizadas. Hay pedidos pendientes.|Contar solo entregas realizadas en la base|El indicador conserva su definición.|Usar todas las solicitudes|Cambias el denominador.
10|Fila de ingreso|Una verificación identifica doble captura y autoriza retirar un paso.|Retirar la captura repetida y volver a medir|Actúas sobre la causa.|Repetir la medición sin ajustar|La causa sigue presente.`
    .split("\n")
    .map((x) => x.split("|"));
function Scenario({ row, i }: { row: string[]; i: number }) {
  const [v, V] = useState(0);
  return (
    <details>
      <summary>{row[1]}</summary>
      <p>{row[2]}</p>
      {(i % 2 ? [3, 5] : [5, 3]).map((n) => (
        <button
          key={n}
          className="option"
          aria-pressed={n === v}
          onClick={() => V(n)}
        >
          {row[n]}
        </button>
      ))}
      {v > 0 && (
        <p className={v === 3 ? "good" : "bad"}>
          {v === 3 ? "Correcto. " : "Revisa. "}
          {row[v + 1]}
        </p>
      )}
    </details>
  );
}
export function Office({ p, launch, resume }: Props & { resume: ReactNode }) {
  const j = p.data.pref.job,
    ts = topics(j);
  return (
    <>
      <h1>Turno de oficina</h1>
      <section className="panel desk">
        <small>Expediente E-18 · 08:10</small>
        <h2>Una copia urgente</h2>
        <p>
          Recibe dos anexos, emite el comprobante y{" "}
          {j
            ? "resuelve la entrega y el cambio de salón."
            : "revisa el oficio y la hoja de seguimiento."}
        </p>
        <div className="row">
          {resume}
          <button
            className="primary"
            onClick={() =>
              launch(
                "Turno",
                j ? [4, 0, 5, 10, 17, 13, 46] : [4, 0, 5, 10, 30, 38],
              )
            }
          >
            Iniciar turno · 6 min <ArrowRight />
          </button>
        </div>
      </section>
      <h2>Escenarios de práctica</h2>
      <div className="grid">
        {scenes.map(
          (r, i) => ts.includes(+r[0]) && <Scenario key={i} row={r} i={i} />,
        )}
      </div>
      <h2>Laboratorios</h2>
      <div className="grid">
        {ts.map((t) => (
          <details key={t}>
            <summary>{units[t][0]}</summary>
            <Lab t={t} />
            <Demo job={j} unit={t} />
          </details>
        ))}
      </div>
    </>
  );
}
