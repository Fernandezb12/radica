import { useEffect, useRef, useState } from "react";
import videos from "./aula/videos.json";
import type { Profile } from "./model.ts";
import { mark } from "./Visual.tsx";
export const stamp = (n: number) =>
  [Math.floor(n / 60), Math.floor(n % 60)]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
export function Player({
  p,
  ids,
  read,
}: {
  p: Profile;
  ids: string[];
  read?: () => void;
}) {
  const [id, S] = useState(ids[0]),
    [on, O] = useState(false),
    [fail, F] = useState(false);
  const v = videos.find((x) => x.id === id)!;
  const frame = useRef<HTMLIFrameElement>(null),
    key = "v" + id,
    prev = p.data.track?.[key];
  const tiktok = v.plataforma === "TikTok",
    origin = tiktok
      ? "https://www.tiktok.com"
      : "https://www.youtube-nocookie.com";
  const start = Math.floor(prev?.position ?? 0);
  const [from, B] = useState(0);
  const valid = tiktok
    ? /^\d{18,20}$/.test(v.idExterno)
    : /^[\w-]{11}$/.test(v.idExterno);
  const src =
    origin +
    (tiktok
      ? "/player/v1/" + v.idExterno + "?autoplay=0&controls=1"
      : "/embed/" +
        v.idExterno +
        "?enablejsapi=1&autoplay=0&playsinline=1&rel=0&cc_load_policy=1&origin=" +
        encodeURIComponent(location.origin) +
        "&start=" +
        from);
  useEffect(() => {
    if (!on) return;
    let pos = from,
      dur = v.duracionSegundos ?? 0,
      active = false,
      ready = false;
    function flush(end = false) {
      if (pos > 0 && dur > 0 && pos <= dur + 1)
        mark(p, key, {
          method: "video",
          position: Math.min(pos, dur),
          duration: dur,
          ...(end ? { watched: true } : {}),
        });
    }
    function halt() {
      flush();
      O(false);
      F(true);
    }
    function message(e: MessageEvent) {
      if (e.origin !== origin || e.source !== frame.current?.contentWindow)
        return;
      let x = e.data;
      try {
        if (typeof x === "string") x = JSON.parse(x);
      } catch {
        return;
      }
      if (!x) return;
      const info = tiktok ? x.value : x.info;
      if (["onError", "onPlayerError"].includes(x.event ?? x.type)) {
        halt();
        return;
      }
      if (
        (!tiktok && x.event === "onReady") ||
        (tiktok && x.type === "onPlayerReady")
      ) {
        ready = true;
        if (tiktok && from)
          frame.current?.contentWindow?.postMessage(
            { "x-tiktok-player": true, type: "seekTo", value: from },
            origin,
          );
      }
      if (Number.isFinite(info?.duration) && info.duration > 0)
        dur = info.duration;
      if (Number.isFinite(info?.currentTime)) {
        pos = info.currentTime;
        ready = true;
      }
      const state =
        x.type === "onStateChange" || x.event === "onStateChange"
          ? info
          : info?.playerState;
      if (state === 1) {
        active = true;
        ready = true;
      }
      if (state === 2 || state === 0) {
        active = false;
        flush(state === 0);
      }
    }
    const listen = setInterval(() => {
      if (!tiktok && !ready)
        frame.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "listening", id: 1 }),
          origin,
        );
    }, 500);
    const timeout = setTimeout(() => {
      if (!ready) halt();
    }, 16000);
    const timer = setInterval(() => {
      if (active) flush();
    }, 12000);
    const save = () => flush();
    window.addEventListener("message", message);
    window.addEventListener("offline", halt);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => {
      clearInterval(listen);
      clearInterval(timer);
      clearTimeout(timeout);
      window.removeEventListener("message", message);
      window.removeEventListener("offline", halt);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", save);
      flush();
    };
  }, [on, id]);
  function play(n: number) {
    if (!navigator.onLine) {
      F(true);
      return;
    }
    F(false);
    B(n);
    O(true);
  }
  return (
    <div className="player4">
      {ids.length > 1 && (
        <select
          aria-label="Elegir recurso"
          value={id}
          onChange={(e) => {
            O(false);
            F(false);
            S(e.target.value);
          }}
        >
          {Array.from(new Set(ids)).map((x) => (
            <option key={x} value={x}>
              {videos.find((y) => y.id === x)?.tituloDidactico}
            </option>
          ))}
        </select>
      )}
      <small>
        {v.canal} ·{" "}
        {v.duracionSegundos ? stamp(v.duracionSegundos) : "Video opcional"}{" "}
        {prev?.watched ? " · Reproducción finalizada" : ""}
      </small>
      {!read && <h3>{v.tituloDidactico}</h3>}
      <p>
        {v.estado} · {stamp(v.desde)} – {stamp(v.hasta)}
      </p>
      <p>{v.pregunta}</p>
      {on && valid ? (
        <div className={"frame4 " + (tiktok ? "horizontal4" : "")}>
          <iframe
            ref={frame}
            title={v.tituloDidactico}
            src={src}
            referrerPolicy="strict-origin"
            allow="fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : null}
      {fail && (
        <p role="status">
          No se pudo cargar. Continúa con la explicación local.
        </p>
      )}
      <div className="row">
        {!on && valid && (
          <>
            {start > 3 && !prev?.watched && (
              <button onClick={() => play(start)}>
                ¿Continuar desde {stamp(start)}?
              </button>
            )}
            <button onClick={() => play(v.desde)}>▷ Ver video</button>
            <button onClick={() => play(0)}>Desde el inicio</button>
          </>
        )}
        <button
          onClick={() => {
            O(false);
            mark(p, key, { method: "lectura" });
            read?.();
          }}
        >
          Aprender sin video
        </button>
        <a href={v.url} rel="noreferrer" target="_blank">
          Abrir original ↗
        </a>
      </div>
      <p className="sub4">{v.nota}</p>
    </div>
  );
}
