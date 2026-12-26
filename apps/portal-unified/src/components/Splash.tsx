"use client";

import { useEffect, useState } from "react";

const SEEN_KEY = "im-splash-seen";
const HOLD_MS = 1300;   // tiempo en pantalla antes de salir
const EXIT_MS = 600;    // duración de la salida (debe coincidir con .m-splash-out)

/**
 * Entrada silenciosa: fondo piedra, la marca y la ciudad. Se desvanece sola.
 * Se muestra una sola vez por sesión del navegador.
 */
export function Splash() {
  const [phase, setPhase] = useState<"hidden" | "in" | "out">("hidden");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      /* sin sessionStorage: mostrar igual */
    }
    setPhase("in");
    const exit = setTimeout(() => setPhase("out"), HOLD_MS);
    const done = setTimeout(() => {
      setPhase("hidden");
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* noop */ }
    }, HOLD_MS + EXIT_MS);
    return () => { clearTimeout(exit); clearTimeout(done); };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] bg-m-ground text-m-ink flex flex-col items-center justify-center gap-4 ${phase === "out" ? "m-splash-out" : ""}`}
    >
      <p className="m-fade text-[34px] md:text-[44px] leading-none font-extrabold tracking-[-0.03em]">
        I mendly
      </p>
      <span className="m-fade block w-10 h-px bg-m-ink" style={{ animationDelay: "150ms" }} />
      <p className="m-fade m-label text-m-ash" style={{ animationDelay: "300ms" }}>
        La casa, en calma
      </p>
    </div>
  );
}
