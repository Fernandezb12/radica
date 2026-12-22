import { sandbox } from "./academy/store";

import { Radi } from "./academy/Radi.tsx";
import { Aula } from "./academy/Aula.tsx";
import { ClassicArt, useClassicArt, Guide, sound } from "./academy/Visual.tsx";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Map,
  BriefcaseBusiness,
  ClipboardCheck,
  ChartNoAxesColumn,
  LibraryBig,
  ArrowRight,
} from "lucide-react";
import {
  Activation,
  Welcome,
  Editor,
  Avatar,
  Settings,
  Profiles,
} from "./academy/Profiles.tsx";
import {
  change,
  installation,
  useAcademy,
  refreshAttempt,
} from "./academy/controller.ts";
import { exam, stats, uid, type RecordRun } from "./academy/model.ts";
import { Activity, type Launch } from "./academy/Activity.tsx";
import {
  Today,
  Progress,
  Dupla,
  Practice,
  Library,
  Sample,
} from "./academy/Pages.tsx";
import { Road, Lesson, Office, Cards, Review } from "./academy/Study.tsx";
import { bank, jobs, pool, allowed,dossiers5 } from "./bank.ts";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
import "./academy/design.css";
import "./academy/aula.css";
import "./academy/colibri.css";
import "./academy/focus.css";
import { SyncPanel } from "./academy/SyncPanel";
const nav = ["Hoy", "Ruta", "Oficina", "Simulacros", "Progreso"];
let qr = location.hash.startsWith("#vincular=") ? location.hash.slice(10) : "";
let activation = location.hash.startsWith("#activar=")
  ? location.hash.slice(9)
  : "";
if (sandbox) {
  activation = "";
  qr = "";
}
if (activation) history.replaceState(null, "", "#Activar");
if (qr) history.replaceState(null, "", "#Perfiles");
function route() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
}
function UpdateNotice({ defer }: { defer: boolean }) {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let active = true;
    navigator.serviceWorker
      .register("./sw.js", { scope: "./", updateViaCache: "none" })
      .then((reg) => {
        const check = () => {
          if (active && reg.waiting && navigator.serviceWorker.controller)
            setWorker(reg.waiting);
        };
        if (reg.installing)
          reg.installing.addEventListener("statechange", check);
        check();
        reg.addEventListener("updatefound", () =>
          reg.installing?.addEventListener("statechange", check),
        );
        const refresh = () => {
          if (active && !document.hidden && navigator.onLine)
            void reg.update().catch(() => {});
        };
        document.addEventListener("visibilitychange", refresh);
        window.addEventListener("online", refresh);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return worker && !defer ? (
    <div className="notice" role="status">
      Hay una versión nueva. Termina tu actividad antes de actualizar.{" "}
      <button
        onClick={() => {
          if (worker.state === "activated") {
            location.reload();
            return;
          }
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => location.reload(),
            { once: true },
          );
          worker.postMessage("RADICA_UPDATE");
        }}
      >
        Actualizar Radica
      </button>
    </div>
  ) : null;
}
function App() {
  const [guestTheme, setGuestTheme] = useState<"light" | "dark" | "auto">(
    () => {
      const t = localStorage.getItem(
        sandbox ? "ensayo42:theme" : "radica:theme",
      );
      return t === "dark" || t === "auto" ? t : "light";
    },
  );
  const [dock, dockAt] = useState<HTMLSpanElement | null>(null);
  const { p, temp, message, label, clear } = useAcademy(),
    [page, setPage] = useState(route),
    [job, setJob] = useState(0);
  const [name, a, b] = page.split("/"),
    pref = p?.data.pref,
    j = pref?.job ?? 0;
  const theme = pref?.theme ?? guestTheme;
  const list = Object.values(p?.data.runs ?? {})
    .filter((r) => r.job === j && !r.done && !r.abandoned)
    .sort((a, b) => b.start - a.start);
  const own = (r: RecordRun) =>
    r.owner === installation || r.owner === "legacy";
  const current =
    list.find((r) => exam(r) && own(r)) ??
    list.find(exam) ??
    list.find(own) ??
    list[0];
  const locked = !!current && exam(current);
  const [lease, setLease] = useState("");
  const runId = locked && current && own(current) ? current.rid : "";
  useEffect(() => {
    if (!runId) {
      setLease("");
      return;
    }
    if (!navigator.locks) {
      setLease(runId);
      return;
    }
    let alive = true,
      release = () => {};
    const hold = new Promise<void>((r) => {
      release = r;
    });
    void navigator.locks.request("radica-attempt-" + runId, async () => {
      if (!alive) return;
      try {
        if (p) await refreshAttempt(p.id);
      } catch {
        /* The in-memory copy remains available when storage fails. */
      }
      if (!alive) return;
      setLease(runId);
      await hold;
    });
    return () => {
      alive = false;
      release();
    };
  }, [runId]);
  const record = p?.data.track?.['archived5_'+a]?.complete ? undefined : p?.data.runs[a] ?? current;
  const key =
    name === "Cursos" ? "Ruta" : name === "Inicio" || !name ? "Hoy" : name;
  function go(next: string) {
    qr = "";
    location.hash = next;
    setPage(next);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const handler = () => {
      qr = "";
      setPage(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.title = (p ? key : "Academia") + " · Radica";
  }, [theme, key, p?.id]);
  function finish(s: RecordRun, auto = false) {
    if (!p || s.done || p.data.runs[s.rid]?.done || (!own(s) && exam(s)))
      return;
    if (exam(s) && lease !== s.rid) return;
    change(p, (d) => {
      const r = d.runs[s.rid];
      if (!r.done) {
        if (!auto) sound(p, "mision");
        r.done = auto && r.end ? r.end : Date.now();
        if (r.mode === "Transferencia")
          for (const [id, progress] of Object.entries(d.lessons))
            if (progress === 4 && +id === r.lesson) d.lessons[id] = 5;
      }
    });
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!current?.end || !own(current) || (locked && lease !== current.rid))
      return;
    const tick = () => {
      if (Date.now() >= current.end) finish(current, true);
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [p?.id, current?.rid, current?.end, lease]);
  const launch: Launch = (mode, ids, min = 0, lesson) => {
    if (
      !p ||
      locked ||
      !ids.length ||
      !ids.every((id) =>
        allowed(id,j) && (mode !== "Profundo" || dossiers5.has(id)),
      )
    )
      return;
    const rid = uid(),
      start = Date.now(),
      seed=crypto.getRandomValues(new Uint32Array(1))[0];
    let rnd=seed;
    const order=ids.map(()=>{rnd=(Math.imul(1664525,rnd)+1013904223)>>>0;return Math.floor(3*rnd/4294967296)})
    change(p, (d) => {
      d.runs[rid] = {
        rid,
        edition: 50, seed, viewed:[ids[0]],
        mode,
        lesson,
        job: j,
        owner: installation,
        ids,
        answers: ids.map(() => -1),
        marks: [],
        sure: ids.map(() => false),
        pos: 0,
        start,
        end: min ? start + min * 60000 : 0,
        done: 0,
        offset: 0,
        order,
      };
    });
    go("Actividad/" + rid);
  };
  function review(id: number) {
    if (!p) return;
    const seen = stats(p.data).rows.map((h) => h.id),
      q = bank[id];
    const next = pool(j).find(
      (v) =>
        v.id !== id && !v.transfer && v.unit === q.unit && !seen.includes(v.id),
    );
    launch("Repaso", [id, ...(next ? [next.id] : [])]);
  }
  const resume = current ? (
    <button className="primary" onClick={() => go("Actividad/" + current.rid)}>
      Continuar · {current.mode} <ArrowRight />
    </button>
  ) : null;
  function content() {
    if (runId && lease !== runId)
      return (
        <section className="panel">
          <h2>Intento protegido</h2>
          <p>
            Si está abierto en otra pestaña, continúa allí. Al cerrarla podrás
            seguir aquí.
          </p>
        </section>
      );
    if (locked && (!["Actividad"].includes(name) || record !== current))
      return (
        <section className="panel">
          <h2>{current!.mode} en curso</h2>
          <p>Las ayudas estarán disponibles al entregar.</p>
          {resume}
        </section>
      );
    if (name === "Activar")
      return (
        <Activation
          code={activation}
          done={() => {
            activation = "";
            go("Hoy");
          }}
        />
      );
    if (name === "Muestra") return <Sample go={go} />;
    if (name === "Crear" && !temp) return <Editor job={job} go={go} />;
    if (name === "Perfiles") return <Profiles go={go} initial={qr} />;
    if (name === "Biblioteca") return <Library go={go} enrolled={!!p} />;
    if (!p) return <Welcome go={go} job={job} setJob={setJob} />;
    const props = { p, go, launch };
    switch (key) {
      case "Actividad":
        if (record?.job === j) {
          if (record.abandoned)
            return <p>Intento abandonado · Sin calificación</p>;
          if (!record.done && !own(record) && exam(record))
            return (
              <section className="panel">
                <h2>Evaluación en otro equipo</h2>
                <p>
                  Continúa allí para conservar el reloj y las respuestas. Al
                  entregar aparecerá en tus informes.
                </p>
                <p>La sincronización actualizará el estado de la evaluación.</p>
              </section>
            );
          return (
            <Activity
              {...props}
              key={record.rid}
              record={record}
              finish={finish}
              review={review}
            />
          );
        }
        break;
      case "Aula":
        return <Aula {...props} id={a} />;
      case "Ruta":
        return <Road {...props} />;
      case "Lección":
        return <Lesson {...props} id={+a} />;
      case "Revisar":
        return <Review {...props} id={+a} back={b} />;
      case "Oficina":
        return <Office {...props} resume={resume} />;
      case "Tarjetas":
        return <Cards {...props} />;
      case "Simulacros":
        return <Practice {...props} resume={resume} />;
      case "Dupla":
        return <Dupla />;
      case "Progreso":
        return <Progress {...props} review={review} />;
      case "Perfil":
        return <Settings p={p} go={go} />;
      case "Editar":
        return <Editor p={p} job={j} go={go} />;
      case "Archivo":
        return <Progress {...props} review={review} archive />;
    }
    return <Today {...props} current={current} />;
  }
  const classic = useClassicArt(theme);
  return (
    <ClassicArt.Provider value={classic}>
      <div
        className={
          "app " +
          (locked ? "focus42 " : "") +
          (pref?.reduce ? "reduce " : "") +
          (p ? "signed" : "visitor")
        }
      >
        {!locked && (
          <header>
            <div className="bar">
              <button
                className="brand"
                onClick={() => go(p ? "Hoy" : "Inicio")}
              >
                <img
                  width="38"
                  height="38"
                  className="bird41"
                  src={
                    classic
                      ? "./aula/webp/radi-saluda-144.webp"
                      : "./colibri/radi-96.webp"
                  }
                  alt=""
                />
                Radica
              </button>
              {p && (
                <nav>
                  {[
                    House,
                    Map,
                    BriefcaseBusiness,
                    ClipboardCheck,
                    ChartNoAxesColumn,
                  ].map((I, i) => (
                    <button
                      key={i}
                      aria-current={nav[i] === key ? "page" : undefined}
                      onClick={() => go(nav[i])}
                    >
                      <I />
                      {nav[i]}
                    </button>
                  ))}
                </nav>
              )}
              <span id="dock4" ref={dockAt} />
              <button
                className="lib"
                onClick={() => go("Biblioteca")}
                aria-label="Biblioteca"
              >
                <LibraryBig />
                <span>Biblioteca</span>
              </button>
              {p ? (
                <button
                  className="me"
                  aria-label="Mi perfil"
                  onClick={() => go("Perfil")}
                >
                  <Avatar n={pref!.avatar} />
                  <span>Mi perfil</span>
                </button>
              ) : (
                <button className="primary" onClick={() => go("Crear")}>
                  Crear cuenta
                </button>
              )}
            </div>
          </header>
        )}
        <main>
          <UpdateNotice defer={!!current || key === "Dupla"} />
          {sandbox && !locked && (
            <div className="notice">
              Modo de prueba · Historial separado en este navegador.{" "}
              <a href="./">Volver a Radica</a>
            </div>
          )}
          {!locked &&
            key !== "Actividad" &&
            !["Editar", "Crear"].includes(key) && (
              <div
                className="theme42"
                role="group"
                aria-label="Tema de la página"
              >
                <span>Tema</span>
                {(["light", "dark", "auto"] as const).map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={theme === t}
                    onClick={() => {
                      if (p)
                        change(p, (d) => {
                          d.pref.theme = t;
                        });
                      else {
                        setGuestTheme(t);
                        localStorage.setItem(
                          sandbox ? "ensayo42:theme" : "radica:theme",
                          t,
                        );
                      }
                    }}
                  >
                    {["Claro", "Oscuro", "Auto"][i]}
                  </button>
                ))}
              </div>
            )}
          {message && (
            <p role="alert" className="notice">
              {message} <button onClick={clear}>Cerrar</button>
            </p>
          )}
          {p && !locked && (
            <div className="spread strip">
              <select
                aria-label="Cambiar cargo"
                disabled={locked}
                value={j}
                onChange={(e) => {
                  const job = +e.target.value;
                  change(p, (d) => (d.pref.job = job));
                  go(
                    ["Lección", "Revisar"].includes(key)
                      ? "Ruta"
                      : key === "Actividad"
                        ? "Hoy"
                        : key,
                  );
                }}
              >
                {jobs.slice(0, 2).map((v, i) => (
                  <option key={v} value={i}>
                    {i ? "470" : "407"} · {v}
                  </option>
                ))}
              </select>
              <SyncPanel key={p.id} p={p} label={label} temp={temp} />
            </div>
          )}
          <div
            key={page === "Perfiles" ? page : [page, p?.id, j].join(":")}
            className="screen"
          >
            {p && !locked && <Guide p={p} section={key} />}
            {content()}
          </div>
        </main>
        {p &&
          !locked &&
          ![
            "Dupla",
            "Perfiles",
            "Crear",
            "Perfil",
            "Editar",
            "Activar",
            "Muestra",
          ].includes(key) &&
          dock && (
            <Radi
              dock={dock}
              key={p.id + page + j + (record?.pos ?? 0)}
              p={p}
              go={go}
              launch={launch}
              page={page}
              record={key === "Actividad" ? record : undefined}
            />
          )}
      </div>
    </ClassicArt.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
