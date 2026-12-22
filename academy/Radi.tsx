import { question42 } from "./options42";
import { editionCases } from "./cases42";
import { createPortal } from "react-dom";
import { useState, useEffect, useRef } from "react";
import type { Props } from "./Pages.tsx";
import { guidance, privateText } from "./coach";
import cases from "./aula/casos.json";
import { actions, retrieve, widgets } from "./knowledge.ts";
import { Art, Sheet } from "./Visual.tsx";
import { local, hosted, transport } from "./sync.ts";
import { bank, pool } from "../bank.ts";
import { stats, type RecordRun } from "./model.ts";
import { lessons } from "./material.ts";
import { lessons4, Example } from "./Aula.tsx";
import { Stock } from "./Challenges.tsx";
import { z } from "zod";
const schema = z.object({
  text: z.string().max(850),
  visual: z.enum(widgets),
  practice: z
    .object({
      question: z.string(),
      answer: z.int().min(0).max(2),
      options: z.array(z.string()).length(3),
      why: z.string(),
    })
    .optional(),
});
type Reply = z.infer<typeof schema>;
type Message = {
  workshop?: string;
  plain?: boolean;
  label: string;
  reply: Reply;
  unit: number;
  ai: boolean;
};
function Markdown({ text }: { text: string }) {
  const [count, C] = useState(
    matchMedia("(prefers-reduced-motion:reduce)").matches ||
      document.querySelector(".reduce")
      ? text.length
      : 0,
  );
  useEffect(() => {
    const t = setInterval(
      () =>
        C((n) => {
          if (n >= text.length) clearInterval(t);
          return n + 14;
        }),
      18,
    );
    return () => clearInterval(t);
  }, [text]);
  return (
    <div>
      {text
        .slice(0, count)
        .split("\n")
        .map((line, i) => (
          <p key={i}>
            {line
              .replace(/^- /, "• ")
              .split("**")
              .map((v, k) => (k % 2 ? <strong key={k}>{v}</strong> : v))}
          </p>
        ))}
    </div>
  );
}
function Widget({ m }: { m: Message }) {
  const [a, A] = useState(-1),
    u = lessons4[m.unit],
    q = m.reply.practice ?? {
      question: u.practicaGuiada.pregunta,
      options: u.practicaGuiada.opciones,
      answer: u.practicaGuiada.indiceCorrecto,
      why: u.practicaGuiada.explicacion,
    };
  switch (m.reply.visual) {
    case "inventario":
      return <Stock />;
    case "tabla":
      return (
        <Sheet
          headers={["Dato", "Aplicación"]}
          rows={[[u.unidad, u.ejemplo]]}
        />
      );
    case "tarjeta":
      return (
        <details>
          <summary>{q.question}</summary>
          {q.why}
        </details>
      );
    case "pregunta":
      return (
        <>
          <h3>{q.question}</h3>
          {q.options.map((o, i) => (
            <button
              className="option"
              aria-pressed={a === i}
              key={i}
              onClick={() => A(i)}
            >
              {o}
            </button>
          ))}
          {a >= 0 && (
            <p>
              {a === q.answer ? "✓ Correcto" : "Vuelve a comparar"} · {q.why}
            </p>
          )}
          <small>
            Práctica sin nota {m.ai ? "· Generada, sin revisión" : ""}
          </small>
        </>
      );
    case "documento":
      return (
        <details>
          <summary>Ver el documento de ejemplo</summary>
          <p>{u.ejemplo}</p>
          <Art id={u.figura} />
        </details>
      );
    case "mapa":
      return (
        <div className="flow">
          {u.unidad} → {u.objetivo} → {u.ejemplo}
        </div>
      );
    case "razonamiento":
      return (
        <ol>
          <li>{u.objetivo}</li>
          <li>{u.ejemplo}</li>
        </ol>
      );
    default:
      return <Example i={m.unit} />;
  }
}
export function Radi({
  p,
  go,
  launch,
  page,
  record,
  dock,
}: { dock: HTMLSpanElement; page: string; record?: RecordRun } & Props) {
  const [open, O] = useState(false),
    [text, T] = useState(""),
    [history, H] = useState<Message[]>([]),
    [busy, B] = useState(false),
    [available, Q] = useState(false),
    [fallback, F] = useState(false),
    [notice, N] = useState("");
  const end = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null),
    btn = useRef<HTMLButtonElement>(null);
  const st = stats(p.data),
    j = p.data.pref.job,
    [section, key] = page.split("/"),
    h = st.errors[0];
  const deep = editionCases(record?.edition);
  const [reviewIndex, setReview] = useState<number>();
  useEffect(() => {
    const review = (ev: Event) => {
      const index = (ev as CustomEvent<number>).detail;
      if (!record?.done || record.ids[index] === undefined) return;
      setReview(index);
      O(true);
      H([]);
      N("");
      F(false);
      const id = record.ids[index],
        q = id >= 300 ? deep[id - 300] : bank[id];
      T(("Explícame paso a paso " + q.task).slice(0, 220));
    };
    window.addEventListener("radi-review", review);
    return () => window.removeEventListener("radi-review", review);
  }, [record]);
  const position = reviewIndex ?? record?.pos ?? 0;
  const selected = record?.ids[position];
  const question =
    record && record.mode !== "Turno" && selected !== undefined && selected<300
      ? question42(selected, record.edition)
      : undefined;
  const chosen = record?.answers[position] ?? -1;
  const unit =
    question?.unit ??
    (selected !== undefined && selected >= 300
      ? deep[selected - 300]?.unit
      : undefined) ??
    (section === "Aula"
      ? Math.max(
          0,
          key?.startsWith("TRD-")
            ? 1
            : (cases.find((c) => c.id === key)?.unit ??
                lessons4.findIndex((x) => x.id === key)),
        )
      : section === "Lección"
        ? (lessons[+key]?.unit ?? 0)
        : h
          ? bank[h.id].unit
          : 0);
  const body = (t: number, intent: number) => ({
    profile: p.id,
    job: j,
    unit: t,
    intent,
    ...(question && !question.transfer && question.unit === t && chosen >= 0
      ? { id: question.id, answer: chosen }
      : {}),
  });
  const can =
    (local || hosted) &&
    p.created &&
    !!p.last &&
    (!question || (chosen >= 0 && !question.transfer));
  async function request(
    cmd: string,
    t: number,
    intent: number,
    signal: AbortSignal,
    questionText = "",
  ) {
    const response = await transport(
      cmd,
      {
        ...body(t, intent),
        ...(questionText
          ? {
              question: questionText,
              previous:
                history.length && history.at(-1)?.ai
                  ? history.at(-1)!.reply.text.slice(0, 600)
                  : undefined,
            }
          : {}),
      },
      signal,
    );
    if (response.status === 429) return { error: "quota" };
    return response.json();
  }
  const current = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    Q(false);
    panel.current?.focus();
    if (can)
      request("availability", unit, 0, ctrl.signal)
        .then((x) => {
          if (!ctrl.signal.aborted) Q(!!x.budget);
        })
        .catch(() => {
          if (!ctrl.signal.aborted) Q(false);
        });
    const resize = () => {
      if (panel.current && visualViewport)
        panel.current.style.height = visualViewport.height + "px";
    };
    resize();
    visualViewport?.addEventListener("resize", resize);
    return () => {
      ctrl.abort();
      visualViewport?.removeEventListener("resize", resize);
    };
  }, [open, can, unit]);
  useEffect(
    () => () => {
      current.current?.abort();
    },
    [],
  );
  function clearChat() {
    current.current?.abort();
    current.current = null;
    H([]);
    F(false);
    B(false);
    T("");
    N("");
    panel.current
      ?.querySelector("input[type=text],input[aria-label]")
      ?.scrollIntoView({ block: "nearest" });
    panel.current
      ?.querySelector("input[aria-label]")
      ?.closest("form")
      ?.querySelector("input")
      ?.focus();
    const thread = panel.current?.querySelector(".thread4");
    if (thread) thread.scrollTop = 0;
  }
  useEffect(() => {
    if (history.length)
      panel.current
        ?.querySelector(".thread4 section:last-of-type")
        ?.scrollIntoView({ block: "start" });
  }, [history, busy]);
  async function send(intent: number, input = "", editorial = false) {
    if (busy) return;
    const ctrl = new AbortController();
    current.current = ctrl;
    const previous = history.at(-1);
    const info = guidance(input, j, previous?.unit ?? unit, previous?.workshop);
    const t = input ? info.unit : intent === 7 && h ? bank[h.id].unit : unit,
      u = retrieve(t);
    const expl =
      question && chosen >= 0 ? question.options[chosen]?.why : undefined;
    const normative =
      /\bley\b|artículo|decreto|norma|acuerdo|oficial|plazo|derecho de petici/i.test(
        input,
      );
    const weak = st.errors.filter((x) => bank[x.id].unit === t);
    const answers = [
      u.theory,
      u.example,
      u.example,
      expl ??
        "Primero elige una opción en la actividad. Al responder podrás contrastar tu decisión con la regla del caso.",
      u.guide,
      "Ensaya una decisión distinta. Esta práctica no cambia tu nota.",
      "Inténtalo antes de consultar la explicación.",
      weak.length
        ? "Hoy te propongo cinco minutos de **" +
          u.topic +
          "**. Tienes " +
          weak.length +
          " casos por revisar. Empieza con el ejemplo y vuelve a resolver uno sin ayuda."
        : "Prueba la estación de **" +
          u.topic +
          "** y comprueba lo aprendido con una ficha.",
    ];
    let reply: Reply = {
      text: normative
        ? "Puedo respaldar estos puntos. Si tu duda requiere otra norma o un plazo específico, consulta el texto aplicable.\n" +
          u.refs.map((x) => "- " + x.text).join("\n")
        : answers[intent],
      visual: (
        [
          "documento",
          "mapa",
          t === 3 ? "inventario" : "proceso",
          "razonamiento",
          "tarjeta",
          "pregunta",
          "pregunta",
          "documento",
        ] as const
      )[intent],
    };
    if (
      selected !== undefined &&
      selected >= 300 &&
      record?.done &&
      input.startsWith("Explícame paso a paso")
    ) {
      const q = deep[selected - 300];
      reply.text =
        q.doc.note +
        "\n" +
        (chosen >= 0 ? q.options[chosen].why + "\n" : "") +
        q.options[0].label +
        " · " +
        q.options[0].why;
    }
    const reviewed =
      record?.done && question && input.startsWith("Explícame paso a paso");
    if (reviewed) {
      const best = question.options.find((o) => o.ok)!;
      reply.text =
        (chosen >= 0
          ? "Tu elección · " +
            question.options[chosen].label +
            " · " +
            question.options[chosen].why +
            "\n"
          : "") +
        best.label +
        " · " +
        best.why;
    }
    const personal =
      privateText(input) ||
      !!(
        p.data.pref.name &&
        input.toLowerCase().includes(p.data.pref.name.toLowerCase())
      );
    const localOnly = (selected!==undefined&&selected>=300&&input.startsWith("Explícame paso a paso")) ||
      normative ||
      personal ||
      (reviewed &&
        chosen >= 0 &&
        selected !== undefined &&
        question.options[chosen].label !==
          bank[selected].options[chosen].label) ||
      /mi progreso|mis errores|cu[aá]nt[oa]s?.*(aciertos|errores|preguntas)|sincroniz|modo oscuro|modo claro/i.test(
        input,
      );
    const deepReview =
      selected !== undefined &&
      selected >= 300 &&
      record?.done &&
      input.startsWith("Explícame paso a paso");
    if (
      !deepReview &&
      !reviewed &&
      input &&
      info.text &&
      (!normative || info.item?.id === "Caso16")
    )
      reply.text = info.text;
    else if (
      !deepReview &&
      !reviewed &&
      input &&
      !normative &&
      !info.text &&
      intent === 0
    )
      reply.text =
        "No identifiqué el concepto. ¿Te refieres a " +
        u.topic +
        " o a otra tarea del cargo? Prueba con un término como TRD, inventario o atención al usuario.";
    if (
      /mi progreso|mis errores|cu[aá]nt[oa]s?.*(aciertos|errores|preguntas)/i.test(
        input,
      )
    )
      reply.text =
        "En tu ruta has visto " +
        st.first.length +
        " casos distintos. Hay " +
        st.errors.length +
        " errores abiertos y " +
        st.due.length +
        " repasos vencidos. " +
        (h
          ? "Empieza por " + lessons4[bank[h.id].unit].unidad + "."
          : "Puedes probar un simulacro en la sección Simulacros.");
    if (intent === 7 && input && !info.text) reply.text = answers[7];
    if (!history.length && p.data.pref.name)
      reply.text =
        p.data.pref.name +
        ", " +
        (reply.text.startsWith("El auxiliar")
          ? "el" + reply.text.slice(2)
          : reply.text);
    B(true);
    N("");
    T("");
    let generated = false;
    if (personal)
      N("Tu consulta se quedó en este dispositivo. Evita datos personales.");
    F(editorial);
    if (!deepReview && can && !localOnly && !editorial && navigator.onLine) {
      try {
        const x = await request(
          "radi",
          t,
          intent,
          AbortSignal.any([ctrl.signal, AbortSignal.timeout(30000)]),
          input,
        );
        if (ctrl.signal.aborted) return;
        if (x.budget) Q(!!x.budget);
        if (x.error) {
          F(true);
          const reasons: Record<string, string> = {
            quota:
              "Google ha indicado que se alcanzó un límite de uso gratuito. Usa las sugerencias locales o vuelve a escribir más tarde.",
            invalid_key:
              "Google rechazó la clave del servidor. Puedes continuar con las sugerencias locales.",
            timeout:
              "Gemini tardó en responder. Puedes volver a escribir o usar una sugerencia local.",
            invalid:
              "No pude validar la respuesta de Gemini. Aquí tienes la guía local.",
            denied:
              "Este perfil no tiene acceso a Gemini. Puedes usar la guía local.",
            locked: "Gemini está en pausa durante la evaluación.",
          };
          N(
            reasons[x.error] ??
              "Gemini no respondió. Puedes volver a escribir o usar la guía local.",
          );
        } else {
          reply = schema.parse(x.result);
          generated = true;
        }
      } catch (e) {
        if (ctrl.signal.aborted) return;
        F(true);
        N(
          e instanceof Error && e.name === "TimeoutError"
            ? "Gemini tardó demasiado. Puedes continuar con la guía local."
            : "No se pudo conectar con Gemini. Puedes continuar con la guía local.",
        );
      }
    } else if (!navigator.onLine) {
      F(true);
      N("Sin conexión. Puedes seguir con las sugerencias locales.");
    }
    if (ctrl.signal.aborted) return;
    H((prev) => [
      ...prev.slice(-7),
      {
        unit: t,
        workshop: info.item?.id,
        plain: !!input && intent !== 6 && (!generated || !reply.practice),
        label: input || actions[intent],
        reply,
        ai: generated,
      },
    ]);
    B(false);
  }
  const last = history.at(-1),
    topic = last?.unit ?? unit;
  const similar = pool(j).find(
    (q) =>
      q.unit === topic &&
      !q.transfer &&
      q.id !== question?.id &&
      !st.rows.some((x) => x.id === q.id),
  );
  return (
    <>
      {createPortal(
        <button
          className="radiButton"
          aria-label="Preguntar a Radi"
          ref={btn}
          onClick={() => O(true)}
        >
          <Art id="radi-saluda" size={49} />
        </button>,
        dock,
      )}
      {open && (
        <div
          tabIndex={-1}
          ref={panel}
          className="radiPanel"
          role="dialog"
          aria-label="Tutor Radi"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              O(false);
              btn.current?.focus();
            }
          }}
        >
          <div className="spread">
            <Art
              size={62}
              id={
                busy
                  ? "radi-piensa"
                  : !last
                    ? "radi-saluda"
                    : question && chosen >= 0 && !question.options[chosen].ok
                      ? "radi-acompana"
                      : "radi-estudia"
              }
              play
            />
            <div>
              <b>Radi · {lessons4[topic].unidad}</b>
              <div>Guía de estudio · {j ? "470" : "407"}</div>
            </div>
            <button
              onClick={() => {
                O(false);
                btn.current?.focus();
              }}
            >
              Cerrar
            </button>
          </div>
          <div className="thread4">
            <small>
              {busy
                ? "Preparando respuesta…"
                : last
                  ? last.ai
                    ? "Gemini · Revisa la respuesta"
                    : "Guía local de Radica"
                  : can && available
                    ? "Gemini · Tutor de estudio"
                    : "Guía de estudio"}
            </small>
            {!last && !busy && (
              <>
                <h3>
                  {p.data.pref.name
                    ? p.data.pref.name + ", ¿qué quieres entender?"
                    : "¿Qué quieres entender?"}
                </h3>
                <p>
                  {can && available
                    ? "Gemini recibirá tu pregunta académica y contexto del tema. Evita datos personales."
                    : local || hosted
                      ? "Uso los talleres y tu avance. Gemini requiere un perfil autorizado y sincronizado."
                      : "Aquí respondo con los talleres y tu avance. Gemini está disponible en el servidor privado del PC."}
                </p>
              </>
            )}
            {history.map((m, i) => (
              <section key={i + m.label}>
                <b>{m.label}</b>
                <small>
                  {m.ai ? "Gemini · Respuesta de Radi" : "Material de Radica"} ·{" "}
                  {lessons4[m.unit].unidad}
                </small>
                <Markdown text={m.reply.text} />
                {!m.plain && <Widget m={m} />}
                <details>
                  <summary>Fuentes para contrastar</summary>
                  {m.workshop && (
                    <a
                      href={cases.find((c) => c.id === m.workshop)?.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Fuente del taller
                    </a>
                  )}
                  {retrieve(m.unit).refs.map((d) => (
                    <p key={d.url}>
                      {d.text}{" "}
                      <a href={d.url} rel="noreferrer" target="_blank">
                        {d.name}
                      </a>
                    </p>
                  ))}
                </details>
              </section>
            ))}
            {busy && <p role="status">Preparando explicación…</p>}
            {notice && <p role="status">{notice}</p>}
            {last && !busy && (
              <div className="row">
                <button
                  onClick={() => {
                    O(false);
                    go("Aula/" + (last.workshop ?? lessons4[topic].id));
                  }}
                >
                  Abrir tema
                </button>
                {similar && (
                  <button onClick={() => launch("Práctica", [similar.id])}>
                    Resolver caso nuevo
                  </button>
                )}
              </div>
            )}
            {(!last || fallback) && !busy && !text.trim() && (
              <div className="row">
                {fallback && (
                  <small style={{ width: "100%" }}>
                    Sugerencias sin conexión a Gemini
                  </small>
                )}
                {actions.map((v, i) => (
                  <button
                    key={v}
                    disabled={busy}
                    onClick={() => send(i, "", fallback)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>
          {(last || busy || text) && (
            <button className="plain clear42" onClick={clearChat}>
              Limpiar chat
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim() && !busy)
                send(
                  /ejemplo|visual/i.test(text)
                    ? 2
                    : /equivo|error/i.test(text)
                      ? 3
                      : /pista/i.test(text)
                        ? 4
                        : /practica|pregunta/i.test(text)
                          ? 6
                          : /estudi/i.test(text)
                            ? 7
                            : /fácil|sencill/i.test(text)
                              ? 1
                              : 0,
                  text.trim(),
                );
            }}
          >
            <input
              maxLength={220}
              aria-label="Pregunta a Radi"
              placeholder="Ej. ¿Cómo leo una TRD?"
              value={text}
              onChange={(e) => T(e.target.value)}
            />
            <button className="primary" disabled={!text.trim() || busy}>
              Enviar
            </button>
          </form>
        </div>
      )}
    </>
  );
}
