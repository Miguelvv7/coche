"use client";

import Image from "next/image";
import { ViewTransition, useCallback, useEffect, useRef, useState } from "react";
import type { Media, Video } from "@/lib/vehicles/types";
import { Chevron, Close } from "@/components/ui/icons";

/**
 * Galería táctil: carrusel con scroll-snap (swipe nativo en móvil), miniaturas
 * y lightbox a pantalla completa con teclado (← → Esc) y zoom por toque/clic.
 */
export function Gallery({
  id,
  images,
  video,
  title,
  sold,
}: {
  /** Id del coche: enlaza la portada con la foto de su tarjeta al navegar. */
  id: string;
  images: Media[];
  video: Video | null;
  title: string;
  sold: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const total = images.length;
  // Las fotos apaisadas se recortan menos en un marco cuadrado
  const portrait = (images[0]?.height ?? 0) > (images[0]?.width ?? 0);

  const goTo = useCallback(
    (i: number, smooth = true) => {
      const n = (i + total) % total;
      setIndex(n);
      setZoom(false);
      const track = trackRef.current;
      if (track)
        track.scrollTo({
          left: n * track.clientWidth,
          behavior: smooth ? "smooth" : "auto",
        });
    },
    [total],
  );

  // Índice actual al hacer swipe
  const onScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (i !== index) setIndex(i);
  };

  useEffect(() => {
    if (!lightbox) return;
    const trigger = lastTrigger.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") goTo(index + 1, false);
      if (e.key === "ArrowLeft") goTo(index - 1, false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [lightbox, index, goTo]);

  if (total === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-graphite font-medium text-sm text-mute">
        Fotografías próximamente
      </div>
    );
  }

  const current = images[index];

  return (
    <div>
      <div className="relative -mx-4 overflow-hidden ring-white/10 sm:mx-0 sm:rounded-xl sm:ring-1">
        <ViewTransition name={`coche-${id}`} share="morph" default="none">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className={`flex ${portrait ? "aspect-[4/5]" : "aspect-square"} snap-x sm:aspect-[4/3] snap-mandatory overflow-x-auto overscroll-x-contain bg-graphite [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          aria-roledescription="carrusel"
          aria-label={`Fotografías de ${title}`}
        >
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              className="relative h-full w-full shrink-0 snap-center cursor-zoom-in"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setIndex(i);
                setLightbox(true);
              }}
              aria-label={`Ampliar foto ${i + 1} de ${total}`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} — foto ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className={`object-cover ${sold ? "grayscale" : ""}`}
              />
            </button>
          ))}
        </div>
        </ViewTransition>
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-red hover:ring-red sm:flex"
              aria-label="Foto anterior"
            >
              <Chevron className="size-5 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-red hover:ring-red sm:flex"
              aria-label="Foto siguiente"
            >
              <Chevron className="size-5" />
            </button>
            <p
              className="absolute bottom-3 right-3 rounded-md bg-ink/70 px-2.5 py-1 font-medium text-sm backdrop-blur"
              aria-live="polite"
            >
              {index + 1} / {total}
            </p>
          </>
        )}
      </div>

      {total > 1 && (
        <ul
          className="mt-3 flex gap-2.5 overflow-x-auto p-0.5 pb-1 [scrollbar-width:thin]"
          aria-label="Miniaturas"
        >
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === index}
                className="relative block h-[4.5rem] w-28 overflow-hidden rounded-lg opacity-45 ring-1 ring-white/10 transition-opacity hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-red-hi"
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {video && (
        <div className="mt-6">
          <p className="eyebrow mb-3">Vídeo del vehículo</p>
          <video
            src={video.url}
            poster={video.poster ?? undefined}
            controls
            preload="none"
            playsInline
            className="aspect-video w-full rounded-xl bg-graphite"
          >
            Tu navegador no puede reproducir este vídeo.
          </video>
        </div>
      )}

      {/* Lightbox */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Foto ${index + 1} de ${total}: ${title}`}
        hidden={!lightbox}
        className="fixed inset-0 z-[60] bg-black"
      >
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3">
          <p className="font-medium text-sm text-metal">
            {index + 1} / {total}
          </p>
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="inline-flex size-12 items-center justify-center"
            aria-label="Cerrar"
          >
            <Close className="size-6" />
          </button>
        </div>
        {lightbox && current && (
          <button
            type="button"
            className={`relative size-full overflow-auto ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            onClick={() => setZoom((z) => !z)}
            aria-label={zoom ? "Reducir" : "Ampliar"}
          >
            <span
              className={`relative block ${zoom ? "h-[200%] w-[200%]" : "size-full"}`}
            >
              <Image
                src={current.url}
                alt={current.alt || title}
                fill
                sizes="200vw"
                quality={90}
                className="object-contain"
              />
            </span>
          </button>
        )}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1, false)}
              className="absolute left-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center bg-ink/60"
              aria-label="Foto anterior"
            >
              <Chevron className="size-6 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1, false)}
              className="absolute right-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center bg-ink/60"
              aria-label="Foto siguiente"
            >
              <Chevron className="size-6" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
