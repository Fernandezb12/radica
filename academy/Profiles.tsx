import { ask } from "./dialog42";
import release from "../release.json";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Files,
  Boxes,
  ArrowRight,
  Play,
  Users,
  Smartphone,
  RefreshCw,
  Download,
  ChevronRight,
  Cloud,
  WifiOff,
} from "lucide-react";
import { jobs } from "../bank.ts";
import scene from "../office.svg";
import {
  uid,
  defaults,
  profile,
  empty,
  backup,
  imports,
  history,
  type Data,
  type Pref,
  type Profile,
} from "./model.ts";
import {
  useAcademy,
  select,
  add,
  attach,
  change,
  discard,
  synchronize,
  activate,
  error,
} from "./controller.ts";
import { rpc, local, configured, hosted } from "./sync.ts";
export type Go = (page: string) => void;
const names = [
  "Sol",
  "Luna",
  "Río",
  "Montaña",
  "Brote",
  "Flor",
  "Libro",
  "Estrella",
  "Café",
  "Cometa",
];
export function Avatar({ n }: { n: number }) {
  const colors = [
    "#ffcc55",
    "#acd0ff",
    "#8ce0d1",
    "#c2de93",
    "#82d8bb",
    "#ffbaa7",
    "#eed6a8",
    "#bdb2ed",
    "#f3bd91",
    "#aee1ed",
  ];
  return (
    <svg
      role="img"
      aria-label={names[n]}
      viewBox="0 0 52 52"
      className="avatar"
    >
      <circle cx="26" cy="26" r="26" fill={colors[n]} />
      <g
        stroke="#123e40"
        strokeWidth="2.4"
        fill="#fffdf1"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {
          [
            <>
              <circle cx="26" cy="26" r="9" />
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + i * 45 + " 26 26)"}
                  d="M26 9v4"
                />
              ))}
            </>,
            <path d="M33 12C9 12 8 40 28 40Q38 40 42 29C23 35 19 15 33 12Z" />,
            <path
              d="M10 22 Q17 13 26 21T42 20 M10 30 Q17 21 26 29T42 28 M10 38 Q17 29 26 37T42 36"
              fill="none"
            />,
            <path d="M8 36L24 11L32 24L36 18L45 36Z M17 23L23 24L26 20L30 22" />,
            <path d="M26 41V29Q10 29 11 14Q26 15 26 29Q26 12 42 11Q43 26 26 29Z" />,
            <>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx="26"
                  cy="17"
                  rx="6"
                  ry="8"
                  transform={"rotate(" + a + " 26 26)"}
                />
              ))}
              <circle cx="26" cy="26" r="6" fill="#fc5" />
            </>,
            <path d="M10 14Q18 12 26 18Q34 12 42 14V36Q34 34 26 40Q18 34 10 36ZM26 18V40" />,
            <path d="M26 8L31 20L44 22L34 31L37 43L26 36L15 43L18 31L8 22L21 20Z" />,
            <path d="M11 20H35V29Q33 39 23 39Q13 39 11 29ZM35 22Q48 21 41 30L35 31M18 15L17 11M25 15L24 11" />,
            <path d="M25 8L41 21L25 37L11 21ZM25 8V37Q33 38 32 44M11 21H41" />,
          ][n]
        }
      </g>
    </svg>
  );
}
export function Welcome({
  go,
  job,
  setJob,
}: {
  go: Go;
  job: number;
  setJob: (n: number) => void;
}) {
  function begin(i: number) {
    setJob(i);
    go("Crear");
  }
  return (
    <div className="welcome">
      <section className="intro">
        <div>
          <small>Radica · Escuela de empleo público</small>
          <h1>
            Aprende resolviendo
            <br />
            un día de <em>trabajo.</em>
          </h1>
          <p>
            Recibe una petición, organiza un expediente y descubre cómo mejorar
            cada decisión.
          </p>
          <div className="row">
            <button className="primary" onClick={() => begin(job)}>
              Empezar <ArrowRight />
            </button>
            <button onClick={() => go("Perfiles")}>Iniciar sesión</button>
            <button className="plain" onClick={() => go("Muestra")}>
              <Play /> Probar un caso
            </button>
          </div>
        </div>
        <figure className="scene43">
          <img src={scene} alt="Oficina a orillas del Magdalena en Neiva" />
          <img
            className="radi43"
            src="./aula/webp/radi-saluda-512.webp"
            alt="Radi, tu guía de estudio"
          />
        </figure>
      </section>
      <div className="spread">
        <h2>Elige tu cargo</h2>
        <span>Alcaldía de Neiva · Territorial 12</span>
      </div>
      <div className="grid">
        {[Files, Boxes].map((Icon, i) => (
          <button className="job" key={i} onClick={() => begin(i)}>
            <i className={i ? "amber" : ""}>
              <Icon />
            </i>
            <div>
              <small>{i ? "470 · Grado 02" : "407 · Grado 04"}</small>
              <h3>{jobs[i]}</h3>
              <span>
                {i
                  ? "Logística, materiales y calidad"
                  : "Redacción, oficios y sistemas"}
              </span>
            </div>
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="spread">
        <span>Ambos cargos comparten siete unidades de práctica.</span>
        <button onClick={() => go("Perfiles")}>
          <Users /> Entrar
        </button>
      </div>
    </div>
  );
}
export function Editor({ p, job, go }: { p?: Profile; job: number; go: Go }) {
  const [v, V] = useState<Pref>(
      p?.data.pref ?? {
        ...defaults(),
        job,
        theme:
          document.documentElement.dataset.theme === "dark"
            ? "dark"
            : document.documentElement.dataset.theme === "auto"
              ? "auto"
              : "light",
      },
    ),
    [busy, B] = useState(false);
  const [password, setPassword] = useState("");
  function patch(fields: Partial<Pref>) {
    V({ ...v, ...fields });
  }
  async function save(cloud = false) {
    if (
      ((!p && cloud) || (p?.cloud && !p.created) || v.alias) &&
      !(
        /^[a-zA-Z0-9_]{3,24}$/.test(v.alias ?? "") &&
        !/^(admin|administrador|administrator|root|soporte|radica|sistema|moderador)$/i.test(
          v.alias ?? "",
        )
      )
    ) {
      error(
        Error(
          "Elige un usuario disponible de 3 a 24 letras, números o guion bajo.",
        ),
      );
      return;
    }
    B(true);
    try {
      if (p) change(p, (d) => (d.pref = { ...v, name: v.name.trim() }));
      else {
        const fresh = profile(
          { ...empty(), pref: { ...v, name: v.name.trim() } },
          cloud,
        );
        if (cloud) {
          if (
            password.length < 12 ||
            new TextEncoder().encode(password).length > 72
          )
            throw Error(
              "Usa una contraseña de al menos 12 caracteres y máximo 72 bytes.",
            );
          const answer = await rpc("register", {
            profile: fresh.id,
            operation: fresh.operation,
            alias: v.alias,
            password,
          });
          if (answer.profile !== fresh.id)
            throw Error("Registro sin confirmar");
          fresh.created = true;
        }
        await add(fresh);
      }
      go("Hoy");
    } catch (e) {
      error(e);
    } finally {
      B(false);
    }
  }
  return (
    <section className="panel editor">
      <small>{p ? "Preferencias" : "Tu espacio de estudio"}</small>
      <h1>{p ? "Editar perfil" : "Crear mi perfil"}</h1>
      <label>
        Cargo
        <select value={v.job} onChange={(e) => patch({ job: +e.target.value })}>
          {jobs.slice(0, 2).map((j, i) => (
            <option key={i} value={i}>
              {j} · {i ? 470 : 407}
            </option>
          ))}
        </select>
      </label>
      <b>Elige tu avatar</b>
      <div className="faces">
        {names.map((n, i) => (
          <button
            aria-label={n}
            key={n}
            aria-pressed={v.avatar === i}
            onClick={() => patch({ avatar: i })}
          >
            <Avatar n={i} />
          </button>
        ))}
      </div>
      <label>
        Usuario · 3 a 24 letras, números o _
        <input
          aria-label="Usuario"
          value={v.alias ?? ""}
          maxLength={24}
          disabled={!!p?.created}
          onChange={(e) => patch({ alias: e.target.value || undefined })}
          autoComplete="off"
        />
      </label>
      {!p && configured && (
        <label>
          Contraseña para sincronizar
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 12 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      )}
      <label>
        Nombre visible en tu perfil
        <input
          autoComplete="off"
          maxLength={30}
          placeholder="Mi perfil"
          value={v.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </label>
      <div className="row">
        <b>Meta diaria</b>
        {[10, 20, 30, 40].map((n) => (
          <button
            key={n}
            aria-pressed={v.goal === n}
            onClick={() => patch({ goal: n as Pref["goal"] })}
          >
            {n} min
          </button>
        ))}
      </div>
      {p ? (
        <>
          <label>
            Tema
            <select
              value={v.theme}
              onChange={(e) =>
                patch({ theme: e.target.value as Pref["theme"] })
              }
            >
              <option value="auto">Automático</option>
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={v.sound}
              onChange={(e) => patch({ sound: e.target.checked })}
            />{" "}
            Activar sonidos
          </label>
          {v.sound && (
            <label>
              Volumen
              <input
                type="range"
                min="0"
                max="1"
                step=".05"
                value={v.volume ?? 0.24}
                onChange={(e) => patch({ volume: +e.target.value })}
              />
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={v.reduce}
              onChange={(e) => patch({ reduce: e.target.checked })}
            />{" "}
            Reducir movimiento
          </label>
        </>
      ) : (
        <p>
          Guardaremos tus preferencias, respuestas y repasos.{" "}
          {local
            ? "La sincronización de prueba usa la base local de este PC."
            : configured
              ? "Al sincronizar podrás vincular otros equipos."
              : "El servicio de sincronización no está configurado."}
        </p>
      )}
      <div className="row">
        {!p && configured && (
          <button
            disabled={busy}
            className="primary"
            onClick={() => save(true)}
          >
            Crear y sincronizar <Cloud />
          </button>
        )}
        <button
          className={p || !configured ? "primary" : ""}
          disabled={busy}
          onClick={() => save()}
        >
          {p ? "Guardar cambios" : "Usar solo en este dispositivo"}
        </button>
      </div>
    </section>
  );
}
function download(text: string, file: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function Private({ secret, close }: { secret: string; close: () => void }) {
  return (
    <section className="notice">
      <h3>Tu nuevo código privado</h3>
      <p>
        Guárdalo en un lugar seguro. Quien tenga este código podrá recuperar tu
        perfil. Solo se muestra ahora.
      </p>
      <code>{secret}</code>
      <div className="row">
        <button
          onClick={() => navigator.clipboard.writeText(secret).catch(error)}
        >
          Copiar
        </button>
        <button
          onClick={() =>
            download(
              "Radica · Usa este código en Entrar → Recuperar perfil. No lo compartas.\n" +
                secret,
              "radica-privado.txt",
            )
          }
        >
          Descargar
        </button>
        <button onClick={close}>Ya lo guardé</button>
      </div>
    </section>
  );
}
export function Profiles({ go, initial }: { go: Go; initial: string }) {
  const { profiles, temp } = useAcademy();
  const [list, L] = useState<Data[]>([]),
    [code, C] = useState(initial),
    [guest, G] = useState(false),
    [pin, P] = useState(""),
    [secret, S] = useState(""),
    [revoke, R] = useState(true),
    [waiting, W] = useState(false);
  const [user, setUser] = useState(""),
    [pass, setPass] = useState(""),
    [next, setNext] = useState(""),
    [reset, setReset] = useState(false);
  async function connect(recover: boolean) {
    if (guest && recover) {
      error(
        Error(
          "En modo temporal usa un código de vinculación. Recupera el perfil desde un equipo de confianza.",
        ),
      );
      return;
    }
    if (
      recover &&
      !(await ask(
        "Se vinculará todo el historial del perfil y se reemplazará el código anterior. ¿Recuperar?",
      ))
    )
      return;
    W(true);
    const token = guest ? uid() : "";
    try {
      const r = await rpc(
        recover ? "recover" : "join",
        { code, revoke },
        token,
      );
      if (r.secret) S(r.secret);
      if (r.profile) {
        await attach(r.profile, token);
        return;
      }
      if (r.pin) {
        P(r.pin);
        const deadline = Date.now() + 300000;
        while (Date.now() < deadline && location.hash === "#Perfiles") {
          await new Promise((resolve) => setTimeout(resolve, 2200));
          const reply = await rpc("poll", { code }, token);
          if (reply.profile && location.hash === "#Perfiles") {
            await attach(reply.profile, token);
            go("Hoy");
            return;
          }
        }
      }
    } catch (e) {
      error(e);
    } finally {
      W(false);
      P("");
    }
  }
  if (secret)
    return (
      <Private
        secret={secret}
        close={() => {
          S("");
          go("Hoy");
        }}
      />
    );
  if (temp)
    return (
      <button onClick={() => go("Perfil")}>
        Cerrar sesión temporal desde Mi perfil
      </button>
    );
  return (
    <div className="grid">
      <section className="panel">
        {configured && (
          <form
            className="login43"
            onSubmit={async (e) => {
              e.preventDefault();
              W(true);
              try {
                const result = await rpc(reset ? "password" : "login", {
                  alias: user.trim(),
                  password: pass,
                  ...(reset ? { next } : {}),
                });
                if (!result.profile)
                  throw Error("Revisa el usuario y la contraseña");
                setPass("");
                setNext("");
                await attach(result.profile);
                go("Hoy");
              } catch (e) {
                error(e);
              } finally {
                W(false);
              }
            }}
          >
            <h2>Iniciar sesión</h2>
            <p>
              {local
                ? "Base privada de este computador"
                : "Sincronización en la nube"}{" "}
              · Usa un navegador de confianza. El perfil quedará disponible sin
              conexión.
            </p>
            <label>
              Usuario
              <input
                required
                autoComplete="username"
                maxLength={24}
                value={user}
                onChange={(e) => setUser(e.target.value)}
              />
            </label>
            <label>
              Contraseña
              <input
                required
                autoComplete="current-password"
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </label>
            {reset && (
              <label>
                Nueva contraseña · mínimo 12 caracteres. Se desconectarán los
                demás equipos de esta cuenta.
                <input
                  required
                  minLength={12}
                  autoComplete="new-password"
                  type="password"
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                />
              </label>
            )}
            <div className="row">
              <button className="primary" disabled={waiting}>
                {reset ? "Guardar e ingresar" : "Ingresar"}
              </button>
              <button type="button" onClick={() => setReset(!reset)}>
                {reset ? "Cancelar" : "Cambiar contraseña"}
              </button>
            </div>
          </form>
        )}
        <h2>Perfiles de este equipo</h2>
        <p>
          Quien use este navegador puede abrir los perfiles guardados. El
          selector no protege tu privacidad.
        </p>
        {profiles.map((p) => (
          <button
            key={p.id}
            className="option"
            onClick={async () => {
              await select(p.id);
              go("Hoy");
            }}
          >
            <Avatar n={p.data.pref.avatar} />{" "}
            {p.data.pref.name || p.data.pref.alias || "Mi perfil"} ·{" "}
            {p.data.pref.job ? 470 : 407} · {history(p.data).length} respuestas
            · Continuar
          </button>
        ))}
        <button className="primary" onClick={() => go("Crear")}>
          Crear mi perfil
        </button>
        <label>
          Importar una copia local
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              try {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 10000000) throw Error();
                L(imports(JSON.parse(await f.text())));
              } catch {
                error(
                  Error(
                    "Copia incompatible. Los perfiles guardados siguen intactos.",
                  ),
                );
              }
            }}
          />
        </label>
        {list.map((d, i) => (
          <button
            key={i}
            className="option"
            onClick={async () => {
              await add(profile(d));
              go("Hoy");
            }}
          >
            Importar {d.pref.name || "Mi perfil"} · {history(d).length}{" "}
            respuestas · Solo local
          </button>
        ))}
      </section>
      {configured && !temp && (
        <section className="panel">
          <Smartphone />
          <h2>Vincular con mi otro equipo</h2>
          <p>
            {local ? "Prueba en otro navegador del mismo PC. " : ""}Usa el
            código temporal del equipo original o tu clave privada. Ayuda para
            entrar · El apodo no permite recuperar datos.
          </p>
          {pin ? (
            <div className="notice">
              Comprueba que ambos equipos muestren <b>{pin}</b>. Confirma en el
              equipo original.
            </div>
          ) : (
            <>
              <label>
                Código
                <input
                  type="password"
                  autoComplete="off"
                  value={code}
                  onChange={(e) =>
                    C(e.target.value.replace(/\s|-/g, "").toUpperCase())
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={guest}
                  onChange={() => G(!guest)}
                />{" "}
                Sesión temporal en un equipo ajeno
              </label>
              <button
                disabled={waiting || code.length !== 20}
                onClick={() => connect(false)}
              >
                Solicitar vínculo
              </button>
              <label>
                <input
                  type="checkbox"
                  checked={revoke}
                  onChange={() => R(!revoke)}
                />{" "}
                Al recuperar, revocar los equipos anteriores
              </label>
              <button
                disabled={waiting || code.length !== 48}
                onClick={() => connect(true)}
              >
                Recuperar perfil
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
function Release() {
  const [network, setNetwork] = useState("Comprobando conexión…");
  useEffect(() => {
    let alive = true,
      current = 0;
    async function check() {
      const id = ++current;
      let state = "Sin conexión";
      if (navigator.onLine) {
        try {
          const r = await fetch(
            local ? "/api/estado" : "./release.json?check=" + Date.now(),
            { cache: "no-store", signal: AbortSignal.timeout(6000) },
          );
          const info = await r.json();
          state =
            local && info.ready
              ? "Servidor y base local conectados"
              : !local && info.version
                ? "Sitio en línea"
                : "Servicio no disponible";
        } catch {
          state = local
            ? "Servidor local inaccesible"
            : "No se pudo verificar la conexión";
        }
      }
      if (alive && current === id) setNetwork(state);
    }
    void check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    const timer = setInterval(check, 30000);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  return (
    <div className="notice" role="status">
      <b>Radica {release.version}</b> · Actualizada el {release.date}
      <br />
      {network}
      <br />
      {local
        ? "Datos en este equipo"
        : configured
          ? "Sincronización configurada"
          : "Modo local en este navegador · Sin servidor remoto"}
    </div>
  );
}
export function Settings({ p, go }: { p: Profile; go: Go }) {
  const { temp, label, profiles } = useAcademy();
  const [code, C] = useState(""),
    [pin, P] = useState(""),
    [secret, S] = useState(""),
    [devices, D] = useState<Awaited<ReturnType<typeof rpc>>>({}),
    [busy, B] = useState(false);
  const call = (cmd: string, extra = {}) =>
    rpc(cmd, { profile: p.id, ...extra }, temp);
  function run(task: () => Promise<void>) {
    if (busy) return;
    B(true);
    task()
      .catch(error)
      .finally(() => B(false));
  }
  const load = async () => D(await call("devices"));
  useEffect(() => {
    if (p.created) load().catch(error);
  }, [p.created, p.id]);
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const timer = setInterval(
      () =>
        call("status", { code })
          .then((r) => {
            if (alive) P(r.pin ?? "");
          })
          .catch((e) => {
            if (alive) {
              C("");
              P("");
              error(e);
            }
          }),
      2200,
    );
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [code]);
  if (secret) return <Private secret={secret} close={() => S("")} />;
  const v = p.data.pref;
  return (
    <div className="grid">
      <section className="panel">
        <Avatar n={v.avatar} />
        <h2>{v.name || v.alias || "Mi perfil"}</h2>
        <Release />
        <p>
          {jobs[v.job]} · {v.goal} min al día
        </p>
        <div className="row">
          <button onClick={() => go("Editar")}>Editar perfil</button>
          {!temp && (
            <button onClick={() => go("Perfiles")}>Cambiar perfil</button>
          )}
        </div>
        {!temp &&
          p.created &&
          profiles.some((x) => !x.cloud && x.data.pref.job === v.job) && (
            <details open>
              <summary>Traer mi historial anterior</summary>
              <p>
                Elige solo tu propio historial de este navegador. Se conservará
                el original. Confirma para añadirlo al perfil actual y
                sincronizarlo.
              </p>
              {profiles
                .filter((x) => !x.cloud && x.data.pref.job === v.job)
                .map((x) => (
                  <button
                    key={x.id}
                    onClick={async () => {
                      if (
                        !(await ask(
                          "¿Es tu historial y deseas añadirlo a este perfil? Se sincronizará en el servidor.",
                        ))
                      )
                        return;
                      change(p, (d) => {
                        if (!d.legacy && x.data.legacy)
                          d.legacy = structuredClone(x.data.legacy);
                        d.track ??= {};
                        for (const [k, t] of Object.entries(
                          x.data.track ?? {},
                        )) {
                          const old = d.track[k];
                          if (
                            !old ||
                            (!old.complete && (t.complete || t.at > old.at))
                          )
                            d.track[k] = structuredClone(t);
                        }
                        for (const [k, l] of Object.entries(x.data.lessons))
                          d.lessons[k] = Math.max(l, d.lessons[k] ?? 0);
                        for (const [k, r] of Object.entries(x.data.reviews))
                          d.reviews[k] ??= structuredClone(r);
                        for (const [k, v] of Object.entries(x.data.runs))
                          if (!d.runs[k]) d.runs[k] = structuredClone(v);
                        for (const [k, v] of Object.entries(x.data.stars))
                          d.stars[k] ??= v;
                      });
                    }}
                  >
                    {x.data.pref.name} · {history(x.data).length} respuestas
                  </button>
                ))}
            </details>
          )}
        <h3>{label}</h3>
        {local && (
          <p>
            Base local de este PC. Prueba el vínculo en otro navegador del mismo
            equipo. El celular y el sitio público tienen almacenamiento
            separado.
          </p>
        )}
        {!!p.last && (
          <p>
            Última confirmación · {new Date(p.last).toLocaleString("es-CO")}
          </p>
        )}
        {hosted && !p.cloud ? (
          <button className="primary" onClick={() => go("Perfiles")}>
            Ingresar para sincronizar
          </button>
        ) : (
          configured && (
            <button
              disabled={busy}
              onClick={() => run(() => (p.cloud ? synchronize() : activate(p)))}
            >
              <RefreshCw />
              {p.cloud ? "Sincronizar ahora" : "Activar sincronización"}
            </button>
          )
        )}
        <div className="row">
          <button onClick={() => download(backup(p), "radica-perfil.json")}>
            <Download /> Exportar progreso
          </button>
          {p.data.legacy && (
            <button onClick={() => go("Archivo")}>Historial anterior</button>
          )}
        </div>
        <p>
          Quitar el perfil borra la copia local. Un equipo desconectado conserva
          su copia hasta volver a conectarse.
        </p>
        <button
          onClick={() =>
            run(async () => {
              if (
                (await ask("¿Quitar el perfil de este equipo?")) &&
                (await discard(p))
              )
                go("Inicio");
            })
          }
        >
          {temp
            ? "Cerrar sesión temporal"
            : p.created && v.alias
              ? "Cerrar sesión en este equipo"
              : "Quitar de este equipo"}
        </button>
        {p.created && !temp && (
          <button
            className="danger"
            onClick={() =>
              run(async () => {
                if (p.queue.length)
                  throw Error(
                    "Sincroniza y respalda los pendientes antes de eliminar el perfil.",
                  );
                if (
                  !(await ask(
                    "¿Eliminar definitivamente el perfil sincronizado y su historial?",
                  ))
                )
                  return;
                const guard = await ask(
                  "Confirma con tu código de recuperación",
                  true,
                );
                if (!guard) return;
                await call("delete", { code: guard.trim().toUpperCase() });
                if (await discard(p, true)) go("Inicio");
              })
            }
          >
            {local
              ? "Eliminar perfil de la base local"
              : "Eliminar mi perfil de la nube"}
          </button>
        )}
      </section>
      {p.created ? (
        <section className="panel">
          <h2>Dispositivos vinculados</h2>
          {devices.devices?.map((d) => (
            <div className="spread" key={d.handle}>
              <span>
                {d.current ? "Este equipo" : "Equipo " + d.handle.slice(0, 5)} ·{" "}
                {new Date(d.joined).toLocaleDateString("es-CO")}
              </span>
              {!d.current && (
                <button
                  onClick={() =>
                    run(async () => {
                      if (
                        await ask(
                          "¿Revocar este equipo? La copia sin conexión no se borrará a distancia.",
                        )
                      ) {
                        await call("revoke", { handle: d.handle });
                        await load();
                      }
                    })
                  }
                >
                  Revocar
                </button>
              )}
            </div>
          ))}
          {!temp && (
            <>
              {code ? (
                <div className="notice">
                  <QRCodeSVG
                    value={
                      location.origin + location.pathname + "#vincular=" + code
                    }
                    marginSize={3}
                    size={160}
                    title="Código temporal"
                  />
                  <p>Código manual · vence en cinco minutos</p>
                  <code>{code}</code>
                  {pin && (
                    <>
                      <p>
                        ¿Ves <b>{pin}</b> en el otro equipo?
                      </p>
                      <button
                        className="primary"
                        onClick={() =>
                          run(async () => {
                            await call("confirm", { pin, code });
                            C("");
                            P("");
                            await load();
                          })
                        }
                      >
                        Confirmar vínculo
                      </button>
                    </>
                  )}
                  <button
                    onClick={() =>
                      run(async () => {
                        await call("cancel", { code });
                        C("");
                        P("");
                      })
                    }
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() =>
                    run(async () => C((await call("issue")).code!))
                  }
                >
                  Continuar en otro dispositivo
                </button>
              )}
              <h3>Recuperación privada</h3>
              <p>
                Sin acceso a otro equipo o al código no podrás recuperar tu
                perfil.
              </p>
              <button
                onClick={() =>
                  run(async () => {
                    if (
                      !(await ask(
                        "Se invalidará el código anterior. ¿Generar uno nuevo?",
                      ))
                    )
                      return;
                    S((await call("rotate")).secret!);
                    await load();
                  })
                }
              >
                {devices.protected
                  ? "Regenerar código"
                  : "Mostrar código privado"}
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="panel">
          <WifiOff />
          <h2>Avance en este navegador</h2>
          <p>
            Puedes estudiar sin conexión. Descarga una copia para trasladar el
            progreso a otro navegador. La copia no concede acceso remoto.
          </p>
        </section>
      )}
    </div>
  );
}

export function Activation({ code, done }: { code: string; done: () => void }) {
  const [busy, B] = useState(false);
  return (
    <section className="panel editor">
      <h1>Activa tu equipo</h1>
      <p>
        Usa tu enlace privado únicamente en un navegador de confianza. El acceso
        quedará guardado aquí.
      </p>
      <button
        className="primary"
        disabled={busy || !local || !code}
        onClick={async () => {
          B(true);
          try {
            const r = await rpc("activate", { code });
            if (r.profile) {
              await attach(r.profile);
              done();
            }
          } catch (e) {
            error(e);
          } finally {
            B(false);
          }
        }}
      >
        Activar y continuar
      </button>
    </section>
  );
}
