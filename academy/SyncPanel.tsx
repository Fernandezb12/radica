import { useRef } from "react";
import { Cloud, CloudOff } from "lucide-react";
import type { Profile } from "./model";
import { local, configured } from "./sync";
import { synchronize } from "./controller";
import { journalPrefix, read, snapshot } from "./store";
export function SyncPanel({
  p,
  label,
  compact = false,
  temp,
}: {
  p: Profile;
  label: string;
  compact?: boolean;
  temp: string;
}) {
  const box = useRef<HTMLDialogElement>(null);
  async function save() {
    const journal = Object.keys(localStorage)
      .filter((k) => k.startsWith(journalPrefix))
      .flatMap((k) => {
        try {
          const v = JSON.parse(localStorage[k]);
          return v.id === p.id ? [v] : [];
        } catch {
          return [];
        }
      });
    const stored = temp ? undefined : await read(p.id).catch(() => undefined);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify({
            version: 3,
            data: p.data,
            archive41: {
              before: temp
                ? undefined
                : await snapshot(p.id).catch(() => undefined),
              stored,
              current: p,
              journal,
            },
          }),
        ],
        { type: "application/json" },
      ),
    );
    a.download = "Radica-respaldo-privado-" + Date.now() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <>
      <button
        className="plain sync"
        aria-live="polite"
        onClick={() => box.current?.showModal()}
      >
        {p.queue.length || !navigator.onLine ? <CloudOff /> : <Cloud />}
        {temp ? "Sesión temporal · " : ""}
        {compact
          ? /Conflicto|revisión|confirmar/.test(label)
            ? "Revisar"
            : !navigator.onLine
              ? "Sin red"
              : p.queue.length
                ? "En cola"
                : label.includes("Guardando")
                  ? "Guardando"
                  : label.includes("Sincronizando")
                    ? "Enviando"
                    : p.cloud && p.last
                      ? "Al día"
                      : "Local"
          : label}
      </button>
      <dialog className="panel backup41" ref={box} aria-label="Sincronización">
        <small>Sincronización · {p.data.pref.name}</small>
        <h2>
          {p.queue.length === 1
            ? "1 cambio pendiente"
            : p.queue.length + " cambios pendientes"}
        </h2>
        <p role="status">{label}</p>
        <p>
          {!p.cloud || !configured
            ? "Modo local. No hay sincronización activa para este perfil."
            : !navigator.onLine
              ? "Sin conexión. Reintentaremos al volver la red."
              : local
                ? "Servidor de este equipo · 127.0.0.1:4193/api/radica. Si no responde, ejecuta npm run review en SIMOO."
                : "Servidor configurado para tu cuenta."}
        </p>
        <p>
          Última confirmación ·{" "}
          {p.last ? new Date(p.last).toLocaleString("es-CO") : "Sin confirmar"}
        </p>
        <p>
          La copia incluye progreso y pendientes. Guárdala en privado.
          Importarla como otro perfil recupera el progreso sin reenviar la cola.
          Conserva este navegador hasta confirmar los cambios.
        </p>
        <div className="row">
          {p.cloud && configured && (
            <button className="primary" onClick={() => void synchronize()}>
              Reintentar
            </button>
          )}
          <button onClick={save}>Descargar respaldo</button>
          <button onClick={() => box.current?.close()}>Cerrar</button>
        </div>
      </dialog>
    </>
  );
}
