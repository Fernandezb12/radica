import {
  Building2,
  MessagesSquare,
  Boxes,
  Send,
  UsersRound,
  SearchCheck,
  PenLine,
  Sheet as TableIcon,
  ChartNoAxesCombined,
  Award,
  ClipboardCheck,
} from "lucide-react";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  useState,
  useEffect,
  useRef,
} from "react";
import figures from "./aula/manifest.json";
import { change } from "./controller.ts";
import type { Profile, Data } from "./model.ts";
export const ClassicArt = createContext(false);
const scheme = matchMedia("(prefers-color-scheme: dark)");
function listenTheme(update: () => void) {
  scheme.addEventListener("change", update);
  return () => scheme.removeEventListener("change", update);
}
export function useClassicArt(theme = "light") {
  const dark = useSyncExternalStore(listenTheme, () => scheme.matches);
  return theme === "dark" || (theme === "auto" && dark);
}
export const asset = "./aula/";
export function Originals() {
  const [index, I] = useState(0),
    [n, N] = useState(0);
  return (
    <details className="panel">
      <summary>Galería de ilustraciones originales</summary>
      <select
        style={{ maxWidth: "100%" }}
        aria-label="Ilustración"
        value={index}
        onChange={(e) => I(+e.target.value)}
      >
        {figures.map((v, i) => (
          <option key={v.id} value={i}>
            {v.alt}
          </option>
        ))}
      </select>
      <div>
        <Art
          key={n}
          id={figures[index].id}
          original
          size={192}
          describe
          play={n}
        />
      </div>
      <button onClick={() => N(n + 1)}>Reproducir animación</button>
    </details>
  );
}
export function Art({
  original = false,
  id,
  size = 100,
  play = false,
  describe = false,
}: {
  original?: boolean;
  id: string;
  size?: number;
  play?: boolean | string | number;
  describe?: boolean;
}) {
  const f = figures.find((x) => x.id === id) ?? figures[0];
  const [motion, M] = useState(false),
    [fallback, F] = useState(false);
  useEffect(() => {
    M(false);
    F(false);
    if (
      !play ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      document.querySelector(".reduce") ||
      (navigator as Navigator & { connection?: { saveData: boolean } })
        .connection?.saveData
    )
      return;
    M(true);
    const t = setTimeout(() => M(false), 950);
    return () => clearTimeout(t);
  }, [id, play]);
  const classic = useContext(ClassicArt);
  if (!original && !classic && !id.startsWith("radi-")) {
    const Icon = (
      {
        oficina: Building2,
        atencion: MessagesSquare,
        inventario: Boxes,
        mensajeria: Send,
        equipo: UsersRound,
        oferta: SearchCheck,
        redaccion: PenLine,
        sistemas: TableIcon,
        calidad: ClipboardCheck,
        progreso: ChartNoAxesCombined,
        logro: Award,
      } as Record<string, typeof Award>
    )[id];
    if (Icon)
      return (
        <Icon
          className="symbol41"
          aria-hidden="true"
          width={56}
          height={56}
          strokeWidth={1.65}
        />
      );
    if (
      [
        "archivo",
        "ventanilla",
        "logistica",
        "diagnostico",
        "profundo",
        "integral",
        "habilidad",
        "repaso",
        "dupla",
        "personalizado",
        "rapido",
        "radi",
      ].includes(id) ||
      ["teoria", "simulacro", "trd"].includes(id)
    )
      return (
        <Badge
          id={
            id === "teoria"
              ? "radi"
              : id === "trd"
                ? "archivo"
                : id === "simulacro"
                  ? "rapido"
                  : id
          }
        />
      );
  }
  return (
    <img
      className="art4"
      width={size}
      height={size}
      style={{ width: size }}
      alt={describe ? f.alt : ""}
      loading="lazy"
      srcSet={
        !motion && !fallback
          ? f.webp.map((w) => asset + w.src + " " + w.width + "w").join(",")
          : undefined
      }
      sizes={f.sizes}
      src={
        asset + (motion ? f.animacion.src : fallback ? f.webp[0].src : f.png)
      }
      onError={() => (motion ? M(false) : F(true))}
    />
  );
}
let audio: HTMLAudioElement | undefined;
export function sound(p: Profile, name = "acierto") {
  if (!p.data.pref.sound) return;
  audio?.pause();
  audio = new Audio(asset + "sonidos/" + name + ".wav");
  audio.volume = p.data.pref.volume ?? 0.24;
  void audio.play().catch(() => {});
}
type Track = NonNullable<Data["track"]>[string];
export function mark(p: Profile, key: string, entry: Partial<Track>) {
  if (
    entry.complete &&
    !p.data.track?.[key]?.complete &&
    key.startsWith("AULA-") &&
    !p.data.pref.reduce &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    const el = document.querySelector(".brand img");
    if (el) {
      const r = el.getBoundingClientRect();
      for (let i = 0; i < 5; i++) {
        const paper = document.createElement("i");
        paper.className = "paper41";
        paper.style.left = r.left + 15 + "px";
        paper.style.top = r.top + 16 + "px";
        document.body.append(paper);
        paper
          .animate(
            [
              {
                transform:
                  "translate(" +
                  (70 + i * 17) +
                  "px," +
                  (110 - i * 11) +
                  "px) rotate(80deg)",
              },
              { transform: "rotate(320deg)", opacity: 0 },
            ],
            { duration: 600, delay: i * 55, fill: "both" },
          )
          .finished.finally(() => paper.remove());
      }
    }
  }
  change(p, (d) => {
    d.track ??= {};
    d.track[key] = { ...d.track[key], ...entry, at: Date.now() };
  });
}
const hints: Record<string, [string, string]> = {
  Hoy: [
    "radi-saluda",
    "Aquí encuentras tu siguiente tarea. El avance local está en este navegador. Exporta una copia antes de borrar datos.",
  ],
  Ruta: [
    "teoria",
    "Elige cualquier estación o retoma donde quedaste. Los dos cargos comparten siete fundamentos.",
  ],
  Oficina: [
    "oficina",
    "Examina los documentos y decide qué hacer. Después verás cómo cambia el trámite.",
  ],
  Simulacros: [
    "simulacro",
    "Elige el ritmo y la profundidad. En evaluación verás las soluciones al entregar.",
  ],
  Dupla: [
    "dupla",
    "Respondan por turnos en este dispositivo. Comparen sus decisiones después de la segunda respuesta.",
  ],
  Progreso: [
    "progreso",
    "Los casos inéditos miden aplicación en una situación nueva. Revisa tus errores y vuelve a intentarlo.",
  ],
  Tarjetas: [
    "logro",
    "Piensa antes de revelar la respuesta. Programa la próxima revisión según lo que recordaste.",
  ],
  Aula: [
    "radi-estudia",
    "Estudia un ejemplo y resuelve una situación nueva. Puedes avanzar por lectura sin consumir datos de video.",
  ],
  Biblioteca: [
    "teoria",
    "Contrasta las fuentes y practica con documentos ficticios.",
  ],
  Perfil: [
    "radi-acompana",
    "Los perfiles locales quedan accesibles en este navegador. Usa una sesión temporal en equipos ajenos.",
  ],
};
export function Guide({ p, section }: { p: Profile; section: string }) {
  const item = hints[section],
    key = "guide4" + Object.keys(hints).indexOf(section);
  const [show, S] = useState(!p.data.track?.[key]?.complete);
  useEffect(() => {
    if (item && !p.data.track?.[key]?.complete) mark(p, key, { complete: true });
  }, [key]);
  if (!item) return null;
  return show ? (
    <div className="help4">
      <Art id={item[0]} size={58} play />
      <div>
        <b>Cómo funciona · {section}</b>
        <div>{item[1]}</div>
      </div>
      <button
        onClick={() => {
          S(false);
          mark(p, key, { complete: true });
        }}
      >
        Entendido
      </button>
    </div>
  ) : (
    <button className="plain guide4" onClick={() => S(true)}>
      ¿Cómo funciona?
    </button>
  );
}
export function Sheet({
  headers,
  rows,
  focus = -1,
}: {
  headers: string[];
  rows: string[][];
  focus?: number;
}) {
  return (
    <div className="tab4">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, k) => (
                <td key={k} className={k === focus && i === 0 ? "lit4" : ""}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Zoom({ url, alt }: { url: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button onClick={() => ref.current?.showModal()}>
        Ampliar original ↗
      </button>
      <dialog className="zoom4" ref={ref}>
        <button onClick={() => ref.current?.close()}>Cerrar</button>
        <div>
          <img src={url} alt={alt} />
        </div>
      </dialog>
    </>
  );
}

const classicModes: Record<string, string> = {
  diagnostico: "simulacro",
  rapido: "simulacro",
  profundo: "archivo",
  integral: "oficina",
  habilidad: "progreso",
  repaso: "teoria",
  personalizado: "sistemas",
  dupla: "dupla",
};
export function Badge({ id }: { id: string }) {
  if (useContext(ClassicArt)) {
    const figure = figures.find((x) => x.id === (classicModes[id] ?? id));
    if (figure)
      return (
        <img
          alt=""
          className="bird41 classic41"
          width="56"
          height="56"
          src={asset + figure.webp[0].src}
        />
      );
  }
  return (
    <img
      className="bird41"
      alt=""
      width="56"
      height="56"
      src={"./colibri/" + id + "-96.webp"}
      srcSet={"./colibri/" + id + "-192.webp 2x"}
    />
  );
}
