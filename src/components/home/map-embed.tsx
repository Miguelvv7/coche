"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { Pin } from "@/components/ui/icons";

/**
 * Mapa con "clic para cargar": Google Maps no se carga (ni instala cookies de terceros)
 * hasta que el usuario lo pide. Mejora privacidad y rendimiento.
 */
export function MapEmbed() {
  const [load, setLoad] = useState(false);
  const src = `https://www.google.com/maps?q=${site.geo.lat},${site.geo.lng}&z=15&output=embed`;
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-graphite sm:aspect-[16/10]">
      {load ? (
        <iframe
          title="Mapa: ubicación de JCL Automoción en Peñaflor (Sevilla)"
          src={src}
          className="size-full grayscale invert-[0.92] hue-rotate-180"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoad(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 text-center"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-red text-white transition-transform group-hover:scale-110">
            <Pin className="size-6" />
          </span>
          <span className="font-medium text-xs">Cargar mapa</span>
          <span className="max-w-xs px-6 text-xs text-mute">
            Al cargarlo se conectará con Google Maps.
          </span>
        </button>
      )}
    </div>
  );
}
