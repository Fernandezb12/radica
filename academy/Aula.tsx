import { Finder, Workshops } from "./Workshop";
import { Counter } from "./Counter";
import { useEffect, useState } from "react";
import r from "./aula/ruta.json";
import files from "./aula/fichas.json";
import course from "./aula/curso_trd.json";
import videos from "./aula/videos.json";
import { Art, Sheet, Zoom, sound, asset, mark } from "./Visual.tsx";
import { Player, stamp } from "./Player.tsx";
import type { Props } from "./Pages.tsx";
import type { Profile } from "./model.ts";
import { stats } from "./model.ts";
import { pool, select, units } from "../bank.ts";
export const lessons4 = r;
const labels = [
  "Entender",
  "Ver un ejemplo",
  "Practicar con ayuda",
  "Resolver un caso",
  "Comprobar lo aprendido",
];
const chapters = course.capitulos;
const compare = [
  ["0186", "0187", "0188"],
  [
    "Transferir las actas al archivo central",
    "Conservar dos años más en gestión",
    "Enviar directamente al histórico",
  ],
  [
    "Enviar un correo con la copia",
    "Iniciar una solicitud nueva",
    "Aclarar si busca el recibo y verificar en el punto presencial",
  ],
  [
    "22 esperadas, falta una",
    "21 esperadas, sin diferencia",
    "22 esperadas, sobra una",
  ],
  [
    "Dejarlo con el visitante y pedir firma",
    "Anotar hora y ausencia, custodiar y aplicar devolución",
    "Abrir y avisar al receptor por teléfono",
  ],
  [
    "Adelantar el conteo de útiles",
    "Cerrar el acta antes del cambio",
    "Acordar responsable de firma del oficio antes de las 14:15",
  ],
  ["Tres", "Una", "Cuatro"],
  ["Destino y anexo", "Anexo y radicado", "Destino y radicado"],
  [
    "0185, ordenar por número",
    "0186, mover solo la fecha",
    "0186, ordenar filas completas por fecha",
  ],
  [
    "Tres paquetes, sobran diez",
    "Cuatro paquetes, sobran diez",
    "Cuatro paquetes, sobran cinco",
  ],
  ["No, 85 % · Verificar", "Sí, 90 % · Hacer", "No, 85 % · Actuar"],
];
const keys = [1, 0, 2, 0, 1, 2, 1, 0, 2, 1, 0];
const strips = [
  [
    "Último asiento · 0056",
    "Suma una unidad · 56 + 1",
    "Conserva el formato · 0057",
  ],
  [
    "Ubica la serie de actas",
    "Lee la fase de gestión",
    "Consulta central solo cuando corresponda",
  ],
  ["«Vengo por el papel»", "¿Vas a entregar algo?", "¿O buscas una respuesta?"],
  ["Saldo · 8 lápices", "Entrada · 2 × 6 = 12", "Salida · 20 − 5 = 15"],
  ["Salida registrada", "En ruta · pendiente", "Entrega · constancia"],
  ["Qué · verificar sala", "Cuándo · antes de las 3", "Quién · apoyo confirma"],
  [
    "Código compartido · 407",
    "Grados distintos · 04 y 02",
    "Revisa la OPEC de cada ficha",
  ],
  [
    "El mensaje ofrece un listado",
    "El adjunto es una agenda",
    "Coteja y reemplaza el anexo",
  ],
  [
    "Selecciona toda la tabla",
    "Ordena por día ascendente",
    "Comprueba que B sigue con 2",
  ],
  ["23 puestos", "2 paquetes cubren 20", "3 paquetes cubren 30"],
  ["9 de 10 pasan", "9 ÷ 10 × 100 = 90 %", "95 − 90 = 5 puntos"],
];
const chapterExamples = [
  "Compras produce contratos. Busca primero Compras y luego la serie Contratos en la tabla aplicable.",
  "Hay doce carpetas de actas. El inventario permite contarlas. Para conocer el plazo consulta la fila Actas en la tabla aprobada.",
  "Un informe financiero y uno de mantenimiento comparten título. Clasifica cada uno por la función y oficina que lo originó.",
  "En este ejemplo, Actas es la serie y Actas del comité técnico es una subdivisión autorizada. Evita crear categorías por comodidad.",
  "Muestra cómo ubicas Contratos. Entrega luego un expediente de Actas para que otra persona identifique su propia fila.",
  "Plazo ficticio de tres años tras cierre. Con dos años transcurridos falta uno. Comprueba el evento de inicio antes de mover la carpeta.",
  "Dos versiones muestran plazos diferentes. Contrasta el período de producción y las evidencias de aprobación con Archivo antes de usar una.",
  "Una serie documenta decisiones de la entidad. Justifica la utilidad de conservarla con evidencia de sus funciones y del contenido.",
  "Si se cumple el plazo de gestión, coteja la serie, organiza el expediente y consulta el cronograma y los soportes de la transferencia primaria.",
];
export const byJob = (p: Profile) =>
  r.filter((x) => x.rutas.includes(p.data.pref.job ? "470" : "407"));
export function next4(p: Profile) {
  const list = byJob(p),
    pending = [...list, ...chapters]
      .filter((x) => p.data.track?.[x.id] && !p.data.track[x.id].complete)
      .sort((a, b) => p.data.track![b.id].at - p.data.track![a.id].at)[0];
  return (
    pending ?? list.find((x) => !p.data.track?.[x.id]?.complete) ?? list[0]
  );
}
export function Gateway({ p, go }: Pick<Props, "p" | "go">) {
  const item = next4(p),
    state = p.data.track?.[item.id];
  return (
    <section className="gate4">
      <Art id="teoria" size={104} />
      <div>
        <small>Teoría y práctica</small>
        <h2>
          {"titulo" in item
            ? item.titulo
            : item.unidad + " · " + labels[state?.step ?? 0]}
        </h2>
        <div className="row">
          <button className="primary" onClick={() => go("Aula/" + item.id)}>
            {state ? "Seguir donde quedé" : "Aprender desde cero"} →
          </button>
          <button onClick={() => go("Aula")}>Ver temas</button>
          <button className="plain" onClick={() => go("Simulacros")}>
            Ya conozco el tema
          </button>
        </div>
      </div>
    </section>
  );
}
export function Aula(props: Props & { id: string }) {
  const { p, go, id } = props,
    list = byJob(p);
  const unit = list.find((x) => x.id === id),
    chapter = chapters.find((c) => c.id === id);
  if (id?.startsWith("Caso")) return <Workshops id={id} p={p} go={go} />;
  if (unit) return <Station {...props} u={unit} />;
  if (chapter) return <Course {...props} c={chapter} />;
  return (
    <>
      <h1>Teoría y práctica</h1>
      <p>
        Aprende con un ejemplo, resuelve un caso y decide si quieres practicar
        más.
      </p>
      <Gateway {...props} />
      <Finder p={p} go={go} />
      <div className="stations4">
        {list.map((u, i) => {
          const state = p.data.track?.[u.id];
          return (
            <button
              className="station4"
              key={u.id}
              onClick={() => go("Aula/" + u.id)}
            >
              <Art id={u.figura} size={94} />
              <div>
                <small>
                  0{i + 1} ·{" "}
                  {state?.complete
                    ? "Dominada"
                    : p.data.track?.[u.casoIndependiente]?.answer !== undefined
                      ? "Necesita repaso"
                      : state
                        ? "En progreso"
                        : "Disponible"}
                </small>
                <h3>{u.unidad}</h3>
                <span>{u.objetivo}</span>
              </div>
            </button>
          );
        })}
      </div>
      <CourseLink p={p} go={go} />
    </>
  );
}
function CourseLink({ p, go }: Pick<Props, "p" | "go">) {
  const target =
    chapters.find((c) => !p.data.track?.[c.id]?.complete) ?? chapters[0];
  return (
    <button className="gate4" onClick={() => go("Aula/" + target.id)}>
      <Art id="trd" size={88} />
      <div>
        <small>Archivo · Curso por capítulos</small>
        <h3>{course.titulo}</h3>
        <span>
          {chapters.filter((c) => p.data.track?.[c.id]?.complete).length} de 9
          completados · Leer o ver →
        </span>
      </div>
    </button>
  );
}
export function Example({ i }: { i: number }) {
  const [n, N] = useState(0),
    [auto, A] = useState(false);
  useEffect(() => {
    if (!auto) return;
    const h = setTimeout(() => {
      if (n === 2) A(false);
      else N(n + 1);
    }, 10000);
    return () => clearTimeout(h);
  }, [n, auto]);
  return (
    <section className="example4">
      <small>Demostración · {n + 1} de 3</small>
      <progress aria-label="Paso del ejemplo" value={n + 1} max={3} />
      <h2 aria-live="polite">{strips[i][n]}</h2>
      {i === 3 ? (
        <div className="boxes4">
          {Array.from({ length: n ? 20 : 8 }, (_, x) => (
            <b key={x} className={n === 2 && x >= 15 ? "out4" : ""}>
              ✎
            </b>
          ))}
        </div>
      ) : i === 1 ? (
        <Sheet
          headers={["Serie", "Gestión", "Central"]}
          rows={[
            ["Actas", "1 año", "5 años"],
            ["Compras", "2 años", "3 años"],
          ]}
          focus={n}
        />
      ) : i === 8 ? (
        <Sheet
          headers={["Registro", "Día"]}
          rows={
            n
              ? [
                  ["B", "2"],
                  ["A", "7"],
                ]
              : [
                  ["A", "7"],
                  ["B", "2"],
                ]
          }
        />
      ) : (
        <Art id={r[i].figura} play={n} size={123} />
      )}
      {n === 2 ? (
        <p>{r[i].ejemplo}</p>
      ) : (
        <p>{r[i].objetivo}. Observa qué dato cambia en el siguiente paso.</p>
      )}
      <div className="row">
        <button
          disabled={!n}
          onClick={() => {
            N(n - 1);
            A(false);
          }}
        >
          ← Paso
        </button>
        <button
          onClick={() => {
            A(!auto);
            if (!auto) N(0);
          }}
        >
          {auto ? "Pausar" : "Reproducir · 30 s"}
        </button>
        <button
          disabled={n === 2}
          onClick={() => {
            N(n + 1);
            A(false);
          }}
        >
          Paso →
        </button>
      </div>
    </section>
  );
}
type Q = (typeof r)[number]["practicaGuiada"];
function Quiz({
  q,
  p,
  id,
  after,
  title = "Continuar",
}: {
  q: Q;
  p: Profile;
  id: string;
  after: () => void;
  title?: string;
}) {
  const state = p.data.track?.[id],
    a = state?.answer,
    ok = a === q.indiceCorrecto;
  const [pulse, P] = useState(0);
  return (
    <section className="quiz4">
      <h2>{q.pregunta}</h2>
      {q.opciones.map((o, n) => (
        <button
          key={n}
          disabled={a !== undefined}
          className={
            "option " +
            (a === undefined
              ? ""
              : n === q.indiceCorrecto
                ? "right4"
                : n === a
                  ? "wrong4"
                  : "")
          }
          onClick={() => {
            const good = n === q.indiceCorrecto;
            mark(p, id, { answer: n, complete: state?.complete || good });
            P(Date.now());
            if (good && !state?.complete) sound(p, "acierto");
          }}
        >
          {"ABC"[n]} · {o}
          {a !== undefined && (
            <strong>
              {n === q.indiceCorrecto
                ? " ✓ Respuesta correcta"
                : n === a
                  ? " ✕ Tu respuesta"
                  : ""}
            </strong>
          )}
        </button>
      ))}
      {a !== undefined && (
        <div role="status">
          <div className="feedback4">
            <Art
              id={ok ? "radi-celebra" : "radi-acompana"}
              play={pulse}
              size={84}
            />
            <div>
              <b>{ok ? "¡Lo lograste!" : "Necesita repaso"}</b>
              <p>{q.explicacion}</p>
            </div>
          </div>
          <div className="row">
            <button
              onClick={() => {
                changeAnswer(p, id);
                P(0);
              }}
            >
              Reintentar
            </button>
            {ok && (
              <button className="primary" onClick={after}>
                {title}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
import { change } from "./controller.ts";
function changeAnswer(p: Profile, id: string) {
  change(p, (d) => {
    if (d.track?.[id]) {
      delete d.track[id].answer;
      d.track[id].at = Date.now();
    }
  });
}
function Station({ p, u, go, launch }: Props & { u: (typeof r)[number] }) {
  const i = r.indexOf(u),
    f = files.find((x) => x.id === u.casoIndependiente)!,
    progress = p.data.track?.[u.id],
    step = progress?.step ?? 0;
  const [doc, D] = useState(true),
    [reason, R] = useState("");
  useEffect(() => {
    if (!progress) mark(p, u.id, { step: 0 });
  }, []);
  function move(n: number) {
    mark(p, u.id, { step: n });
    D(true);
    window.scrollTo(0, 0);
  }
  const task = {
    pregunta: f.pregunta,
    opciones: compare[i],
    indiceCorrecto: keys[i],
    explicacion: f.solucionTrasResponder,
  };
  const guide = p.data.track?.["gui" + f.id]?.complete,
    applied = p.data.track?.[f.id]?.complete,
    extra = u.apoyosOpcionales.filter((id) => id !== "V18");
  const seen = stats(p.data).rows.map((h) => h.id),
    available = pool(p.data.pref.job).filter((q) => !q.transfer);
  const other = available.find(
    (q) => units[q.unit][0] === u.unidad && !seen.includes(q.id),
  );
  const next = byJob(p)[byJob(p).indexOf(u) + 1];
  return (
    <>
      <button className="plain" onClick={() => go("Aula")}>
        ← Teoría y práctica
      </button>
      <div className="spread">
        <h1>{u.unidad}</h1>
        <small>
          Paso {step + 1} de 5 ·{" "}
          {progress?.complete
            ? "Dominada"
            : applied
              ? "Respondida"
              : p.data.track?.[f.id]?.answer !== undefined
                ? "Necesita repaso"
                : "En curso"}
        </small>
      </div>
      <div className="steps4">
        {labels.map((l, n) => (
          <button
            key={l}
            aria-current={n === step ? "step" : undefined}
            disabled={(n === 3 && !guide) || (n === 4 && !applied)}
            onClick={() => move(n)}
          >
            {n + 1} · {l}
          </button>
        ))}
      </div>
      {step === 0 && (
        <>
          <div className="learn4">
            <section className="panel">
              <Art id={u.figura} size={134} play describe />
              <small>{i === 1 ? "En pocos minutos" : "Concepto clave"}</small>
              <h2>{u.objetivo}</h2>
              <p>{u.teoria}</p>
              <button className="primary" onClick={() => move(1)}>
                Ver ejemplo →
              </button>
            </section>
            {i === 0 ? <Counter p={p} /> : <Workshops unit={i} p={p} go={go} />}
          </div>
          {u.videoInicial && (
            <details className="panel" open={[1, 2, 8, 10].includes(i)}>
              <summary>
                Recurso opcional ·{" "}
                {videos.find((x) => x.id === u.videoInicial)?.tituloDidactico}
              </summary>
              <Player p={p} ids={[u.videoInicial, ...extra]} />
            </details>
          )}

          {i === 1 && (
            <>
              <CourseLink p={p} go={go} />
              <References />
            </>
          )}
        </>
      )}
      {step === 1 && (
        <>
          <Example i={i} />
          <button className="primary" onClick={() => move(2)}>
            Empezar práctica guiada →
          </button>
        </>
      )}
      {step === 2 && (
        <div className="learn4">
          <section className="panel">
            <Art id="radi-piensa" size={112} />
            <h3>Recuerda</h3>
            <p>{u.teoria}</p>
            <details>
              <summary>Consultar ejemplo</summary>
              {u.ejemplo}
            </details>
          </section>
          <Quiz
            p={p}
            q={u.practicaGuiada}
            id={"gui" + f.id}
            after={() => move(3)}
            title="Abrir caso independiente"
          />
        </div>
      )}
      {step === 3 && (
        <>
          <div className="row switch4">
            <button aria-pressed={doc} onClick={() => D(true)}>
              Documento
            </button>
            <button aria-pressed={!doc} onClick={() => D(false)}>
              Pregunta
            </button>
          </div>
          <div className="learn4">
            <section className={"panel " + (doc ? "" : "fold4")}>
              <small>{f.id} · Datos ficticios</small>
              <h2>{f.titulo}</h2>
              <p>{f.contexto}</p>
              <Sheet headers={f.encabezados} rows={f.filas} />
              <details>
                <summary>Transcripción</summary>
                {f.textoAlternativo}
              </details>
              <Zoom url={asset + f.recurso} alt={f.textoAlternativo} />
            </section>
            <div className={doc ? "fold4" : ""}>
              <Quiz
                p={p}
                q={task}
                id={f.id}
                after={() => move(4)}
                title="Comprobar aprendizaje"
              />
              {p.data.track?.[f.id]?.answer !== undefined && other && (
                <button onClick={() => launch("Repaso", [other.id])}>
                  Practicar uno parecido
                </button>
              )}
            </div>
          </div>
        </>
      )}
      {step === 4 && (
        <>
          <div className="learn4">
            <section className="panel">
              <Art
                id={progress?.complete ? "radi-gradua" : "radi-estudia"}
                size={104}
                play={!!progress?.complete}
              />
              <h2>{progress?.complete ? "Estación dominada" : u.objetivo}</h2>
              <p>{f.solucionTrasResponder}</p>
              {i === 1 && (
                <>
                  <Sheet
                    headers={["Transferencia", "Origen", "Destino"]}
                    rows={[
                      ["Primaria", "Gestión", "Central"],
                      ["Secundaria", "Central", "Histórico"],
                    ]}
                  />
                  <p>
                    ¿Qué cambia en el destino? Explícalo con tus palabras antes
                    de comparar.
                  </p>
                  <label>
                    Mi explicación · Solo en pantalla
                    <textarea
                      rows={3}
                      value={reason}
                      maxLength={500}
                      onChange={(e) => R(e.target.value)}
                    />
                  </label>
                  <details>
                    <summary>Comparar mi explicación</summary>La secundaria
                    lleva al histórico los documentos de conservación
                    permanente. Aplica la tabla y el procedimiento de la
                    entidad.
                  </details>
                </>
              )}
              {!progress?.complete ? (
                <button
                  className="primary"
                  onClick={() => {
                    mark(p, u.id, { complete: true });
                    sound(p, "mision");
                  }}
                >
                  Finalizar estación
                </button>
              ) : (
                <div className="row">
                  <button
                    className="primary"
                    onClick={() =>
                      launch(
                        "Rápido",
                        select(
                          available.map((x) => x.id),
                          10,
                          seen,
                        ),
                        10,
                      )
                    }
                  >
                    Simulacro rápido
                  </button>
                  <button onClick={() => go(next ? "Aula/" + next.id : "Aula")}>
                    {next ? "Siguiente estación" : "Ver todas"}
                  </button>
                </div>
              )}
            </section>
            {i === 1 ? (
              <Player p={p} ids={["V18", "V20"]} />
            ) : (
              <section className="panel">
                <h3>Ahora sin ayuda</h3>
                <p>
                  Comprueba si puedes transferir la idea a otro problema. El
                  simulacro opcional contiene diez preguntas de entrenamiento.
                </p>
                {other && (
                  <button onClick={() => launch("Repaso", [other.id])}>
                    Aplicar en otra situación
                  </button>
                )}
              </section>
            )}
          </div>
          {i === 1 && <References />}
        </>
      )}
      {step > 0 && (
        <button className="plain" onClick={() => move(step - 1)}>
          ← Anterior
        </button>
      )}
    </>
  );
}
function References() {
  return (
    <p className="sub4">
      Síntesis de Radica. Los tiempos del ejercicio son ficticios. Verifica la
      TRD aplicable y el procedimiento vigente con Archivo.{" "}
      <a href={course.fuentes[0]} target="_blank" rel="noreferrer">
        Ley 594 de 2000, arts. 23 y 24
      </a>{" "}
      ·{" "}
      <a href={course.fuentes[1]} target="_blank" rel="noreferrer">
        Acuerdo AGN 001 de 2024
      </a>
    </p>
  );
}
function Course({ p, c, go }: Props & { c: (typeof chapters)[number] }) {
  const i = chapters.indexOf(c),
    s = p.data.track?.[c.id],
    vid = p.data.track?.["v" + c.video],
    v = videos.find((x) => x.id === c.video)!;
  useEffect(() => {
    if (!s) mark(p, c.id, { step: 0 });
  }, []);
  const ready = s?.method || vid?.watched,
    done = chapters.filter((x) => p.data.track?.[x.id]?.complete).length;
  function read() {
    mark(p, c.id, { method: "lectura" });
    requestAnimationFrame(() =>
      document.getElementById("control4")?.scrollIntoView(),
    );
  }
  return (
    <>
      <button className="plain" onClick={() => go("Aula/AULA-F02")}>
        ← Archivo · En pocos minutos
      </button>
      <div className="spread">
        <h1>Curso de TRD</h1>
        <b>{done} de 9 capítulos</b>
      </div>
      <div className="course4">
        <section>
          <small>
            Capítulo {i + 1} · {stamp(c.duracionSegundos)}
          </small>
          <h2>{c.titulo}</h2>
          <details open={["Explicación", "Demostración"].includes(v.estado)}>
            <summary>
              {v.estado} opcional · {c.video}
            </summary>
            <Player
              p={p}
              ids={[c.video]}
              read={() => document.getElementById("lectura4")?.scrollIntoView()}
            />
          </details>
          <section id="lectura4" className="panel">
            <Art id={done === 9 ? "radi-gradua" : "radi-estudia"} size={92} />
            <small>Lectura de Radica · {c.video}</small>
            <h3>{v.pregunta}</h3>
            <p>{c.idea}</p>
            <div className="flow">{chapterExamples[i]}</div>
            <References />
            {!ready ? (
              <button className="primary" onClick={read}>
                Terminé la lectura
              </button>
            ) : (
              <p>
                {vid?.watched ? "Reproducción finalizada" : "Lectura terminada"}{" "}
                · {s?.complete ? "Control superado" : "Resuelve el control"}
              </p>
            )}
          </section>
          <div id="control4">
            {ready && (
              <Quiz
                p={p}
                id={c.id}
                q={c.control}
                title={i === 8 ? "Volver a Archivo" : "Siguiente capítulo"}
                after={() => {
                  if (done === 9 && !p.data.track?.diploma?.complete) {
                    sound(p, "logro");
                    mark(p, "diploma", { complete: true });
                  }
                  go("Aula/" + (chapters[i + 1]?.id ?? "AULA-F02"));
                }}
              />
            )}
          </div>
        </section>
        <details className="panel index4" open>
          <summary>Índice del curso</summary>
          <progress max={9} value={done} aria-label="Capítulos superados" />
          {chapters.map((x) => (
            <button
              className="line"
              aria-current={x === c ? "step" : undefined}
              key={x.id}
              onClick={() => go("Aula/" + x.id)}
            >
              <b>{p.data.track?.[x.id]?.complete ? "✓" : x.posicion}</b>
              <div>
                {x.titulo}
                <span>
                  {stamp(x.duracionSegundos)} ·{" "}
                  {p.data.track?.[x.id]?.complete
                    ? "Completado"
                    : p.data.track?.[x.id]
                      ? "En curso"
                      : "Disponible"}
                </span>
              </div>
            </button>
          ))}
          <a href={course.url} target="_blank" rel="noreferrer">
            Lista original · Udearroba ↗
          </a>
        </details>
      </div>
    </>
  );
}
