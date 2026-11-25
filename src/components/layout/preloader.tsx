"use client";

import { useEffect, useState } from "react";
import { site } from "@/config/site";

const KEY = "jcl-intro-seen";

/**
 * Preloader cinematográfico: solo en la primera visita de la sesión, ~1,6 s.
 * No espera a vídeos ni bloquea la navegación (se puede hacer clic para saltarlo).
 * Con prefers-reduced-motion o sin sessionStorage, no se muestra.
 *
 * Se renderiza en el HTML inicial (para evitar el "flash" del contenido) y un
 * pequeño script inline lo retira inmediatamente si ya se vio en esta sesión.
 */
export function Preloader() {
  const [state, setState] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      seen = true;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (seen || reduced) {
      const t = setTimeout(() => setState("gone"), 0);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setState("leaving"), 900);
    const t2 = setTimeout(() => {
      setState("gone");
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* almacenamiento no disponible */
      }
    }, 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (state === "gone") return null;

  return (
    <>
      <script
        // Retira el preloader antes del primer pintado si ya se vio en esta sesión o hay movimiento reducido.
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches||matchMedia("(max-width: 767px)").matches)document.documentElement.classList.add("intro-seen")}catch(e){document.documentElement.classList.add("intro-seen")}`,
        }}
      />
      <div
        aria-hidden="true"
        onClick={() => setState("gone")}
        className={`intro fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink transition-opacity duration-500 ${
          state === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={site.logo.src}
          alt=""
          width={260}
          height={108}
          className="h-[108px] w-[260px]"
          style={{ animation: "rise 0.9s var(--ease-out-expo) both" }}
        />
        <div className="relative mt-8 h-px w-48 overflow-hidden bg-white/10">
          <span
            className="absolute inset-0 origin-left bg-red"
            style={{
              animation: "line-draw 1.1s var(--ease-out-expo) 0.15s both",
            }}
          />
        </div>
      </div>
      <style>{`.intro-seen .intro{display:none}@media (max-width:767px){.intro{display:none}}`}</style>
    </>
  );
}
