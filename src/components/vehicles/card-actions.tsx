"use client";

import { useState } from "react";
import { Compare, Heart, Share } from "@/components/ui/icons";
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

const overlayBtn =
  "relative z-10 inline-flex size-11 items-center justify-center rounded-full bg-ink/65 text-white ring-1 ring-white/15 transition hover:bg-ink/85 hover:ring-white/40 active:scale-90 aria-pressed:bg-red aria-pressed:ring-red";

/** Botones sobre la foto de la tarjeta: guardar y comparar. */
export function CardActions({ id, title }: { id: string; title: string }) {
  const favorites = useFavorites();
  const compare = useCompare();
  const fav = favorites.has(id);
  const comparing = compare.has(id);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => favorites.toggle(id)}
        className={overlayBtn}
        aria-pressed={fav}
        aria-label={`Guardar ${title}`}
      >
        <Heart filled={fav} />
      </button>
      <button
        type="button"
        onClick={() => compare.toggle(id)}
        disabled={!comparing && compare.full}
        className={`${overlayBtn} disabled:opacity-40`}
        aria-pressed={comparing}
        aria-label={`Comparar ${title}`}
      >
        <Compare />
      </button>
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
    "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg bg-white/[.06] text-xs font-medium text-paper/80 transition active:scale-95 hover:bg-white/10 aria-pressed:text-red-hi disabled:opacity-40";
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
        <Compare /> {comparing ? "Comparando" : "Comparar"}
      </button>
      <button type="button" className={cls} onClick={share}>
        <Share /> {copied ? "Enlace copiado" : "Compartir"}
      </button>
    </div>
  );
}
