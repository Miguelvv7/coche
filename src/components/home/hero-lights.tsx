"use client";

import { useState } from "react";

/**
 * Encendido del hero: la foto empieza a oscuras y los faros se encienden con un par de destellos.
 * Al tocar el coche, da una ráfaga. Es decorativo: con «reducir movimiento» se ve la foto final.
 */
export function HeroLights({ lights }: { lights: [number, number][] }) {
  const [flash, setFlash] = useState(0);
  return (
    <>
      <div aria-hidden="true" className="hero-dark absolute inset-0 bg-black" />
      {lights.map(([x, y]) => (
        <span
          // La clave cambia en cada toque para reiniciar la animación
          key={`${x}-${flash}`}
          aria-hidden="true"
          className={`hero-light pointer-events-none absolute ${flash ? "is-flash" : ""}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: "86%",
            aspectRatio: "1.5",
            translate: "-50% -50%",
            background:
              "radial-gradient(closest-side, rgba(255,255,255,.95) 0%, rgba(214,230,255,.55) 9%, rgba(160,195,255,.2) 28%, transparent 70%), radial-gradient(50% 1.6% at 50% 50%, rgba(225,238,255,.9), transparent)",
          }}
        />
      ))}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => setFlash((f) => f + 1)}
        className="pointer-events-auto absolute inset-x-0 top-[36%] h-[34%] cursor-pointer"
      />
    </>
  );
}
