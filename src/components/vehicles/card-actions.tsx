"use client";

import { useState } from "react";
import { useFavorites } from "./favorites";

const btn =
  "relative z-10 inline-flex size-10 items-center justify-center rounded-md bg-ink/60 text-white shadow-sm ring-1 ring-white/15 backdrop-blur transition hover:bg-ink/85 hover:ring-white/40 active:scale-95";

/** Compartir (menú nativo del móvil o copiar enlace) y guardar en favoritos. */
export function CardActions({
  id,
  title,
  path,
}: {
  id: string;
  title: string;
  path: string;
}) {
  const { has, toggle } = useFavorites();
  const [copied, setCopied] = useState(false);
  const fav = has(id);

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

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={share}
        className={btn}
        aria-label={`Compartir ${title}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
        </svg>
        {copied && (
          <span
            role="status"
            className="absolute -bottom-8 right-0 whitespace-nowrap bg-ink px-2 py-1 text-[0.7rem] text-white"
          >
            Enlace copiado
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => toggle(id)}
        className={btn}
        aria-pressed={fav}
        aria-label={
          fav ? `Quitar ${title} de favoritos` : `Guardar ${title} en favoritos`
        }
      >
        <svg
          viewBox="0 0 24 24"
          className={`size-[18px] transition ${fav ? "scale-110 fill-red stroke-red" : "fill-none"}`}
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 5.6 5 5 0 0 1 21.2 11C19 15.6 12 20 12 20Z" />
        </svg>
      </button>
    </div>
  );
}
