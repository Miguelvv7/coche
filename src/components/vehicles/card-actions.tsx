"use client";

import { useState } from "react";
import { ArrowRight, Compare, Heart, Share } from "@/components/ui/icons";
import { useCompare, useFavorites } from "./saved";

/** Menú nativo de compartir del móvil o, si no existe, copia el enlace. */
export function useShare(title: string, path: string) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: `${title} · JCL Automoción`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* el usuario canceló */
    }
  };
  return { share, copied };
}

const cardBtn =
  "relative z-10 inline-flex min-h-12 items-center justify-center gap-2 text-[0.95rem] font-medium text-paper/90 transition-colors hover:bg-white/5 active:bg-white/10 disabled:opacity-40 aria-pressed:text-red-hi";

/** Pie de la tarjeta: guardar, comparar y ver el coche, siempre con su nombre escrito. */
export function CardActions({ id, title }: { id: string; title: string }) {
  const favorites = useFavorites();
  const compare = useCompare();
  const fav = favorites.has(id);
  const comparing = compare.has(id);
  return (
    <div className="mt-auto">
      <div className="grid grid-cols-2 divide-x divide-white/10 border-t border-white/10">
        <button
          type="button"
          onClick={() => favorites.toggle(id)}
          className={cardBtn}
          aria-pressed={fav}
          aria-label={`Guardar ${title}`}
        >
          <Heart filled={fav} /> {fav ? "Guardado" : "Guardar"}
        </button>
        <button
          type="button"
          onClick={() => compare.toggle(id)}
          disabled={!comparing && compare.full}
          className={cardBtn}
          aria-pressed={comparing}
          aria-label={`Comparar ${title}`}
        >
          <Compare /> {comparing ? "Elegido" : "Comparar"}
        </button>
      </div>
      {/* La tarjeta entera ya es un enlace: esto solo lo deja claro a la vista */}
      <span
        aria-hidden="true"
        className="flex min-h-13 items-center justify-center gap-2 bg-white/[.08] font-semibold transition-colors group-hover:bg-red"
      >
        Ver este coche <ArrowRight className="size-5" />
      </span>
    </div>
  );
}

/** Botones con texto para la ficha: guardar, comparar y compartir. */
export function DetailActions({
  id,
  title,
  path,
}: {
  id: string;
  title: string;
  path: string;
}) {
  const favorites = useFavorites();
  const compare = useCompare();
  const { share, copied } = useShare(title, path);
  const fav = favorites.has(id);
  const comparing = compare.has(id);
  const cls =
    "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg bg-white/[.06] text-sm font-medium text-paper/90 transition active:scale-95 hover:bg-white/10 aria-pressed:text-red-hi disabled:opacity-40";
  return (
    <div className="grid grid-cols-3 gap-2">
      <button
        type="button"
        className={cls}
        aria-pressed={fav}
        onClick={() => favorites.toggle(id)}
      >
        <Heart filled={fav} /> {fav ? "Guardado" : "Guardar"}
      </button>
      <button
        type="button"
        className={cls}
        aria-pressed={comparing}
        disabled={!comparing && compare.full}
        onClick={() => compare.toggle(id)}
      >
        <Compare /> {comparing ? "Elegido" : "Comparar"}
      </button>
      <button type="button" className={cls} onClick={share}>
        <Share /> {copied ? "Enlace copiado" : "Enviar"}
      </button>
    </div>
  );
}
