"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  fuelLabel,
  statusLabel,
  transmissionLabel,
  vehicleFullName,
  type Media,
  type Vehicle,
} from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import {
  ArrowRight,
  Chevron,
  Close,
  Compare,
  Heart,
  Share,
  WhatsApp,
} from "@/components/ui/icons";
import { useShare } from "./card-actions";
import { useCompare, useFavorites } from "./saved";

const DOUBLE_TAP_MS = 300;

const isLandscape = (m: Media) =>
  m.width != null && m.height != null && m.width > m.height;

const railBtn =
  "flex flex-col items-center gap-1 text-[0.8125rem] font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,.8)] active:scale-90 transition-transform disabled:opacity-40";
const railIcon =
  "inline-flex size-12 items-center justify-center rounded-full bg-black/45 ring-1 ring-white/20";

function Slide({
  v,
  active,
  near,
  first,
}: {
  v: Vehicle;
  active: boolean;
  /** Solo se cargan las fotos de la diapositiva visible y sus vecinas. */
  near: boolean;
  first: boolean;
}) {
  const name = vehicleFullName(v);
  const path = `/vehiculos/${v.slug}`;
  const favorites = useFavorites();
  const compare = useCompare();
  const { share, copied } = useShare(name, path);
  const [photo, setPhoto] = useState(0);
  const [burst, setBurst] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastTap = useRef(0);
  const fav = favorites.has(v.id);
  const comparing = compare.has(v.id);

  // Doble toque: guarda (nunca quita, para no perder un coche por un toque de más)
  const onTap = () => {
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      if (!fav) favorites.toggle(v.id);
      setBurst((b) => b + 1);
      navigator.vibrate?.(12);
      lastTap.current = 0;
    } else lastTap.current = now;
  };
  const goTo = (i: number) =>
    trackRef.current?.scrollTo({
      left: i * trackRef.current.clientWidth,
      behavior: "smooth",
    });

  return (
    <article
      aria-label={`${name}, ${formatPrice(v.price)}`}
      className="relative h-full w-full overflow-hidden bg-graphite"
    >
      <div
        ref={trackRef}
        // Enfocable para poder pasar las fotos con las flechas del teclado
        tabIndex={0}
        role="group"
        aria-label={`Fotos de ${name}`}
        onClick={onTap}
        onScroll={(e) =>
          setPhoto(
            Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth),
          )
        }
        className="no-scrollbar flex h-full touch-manipulation snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {v.images.map((img, i) => (
          <div
            key={img.id}
            className="relative h-full w-full shrink-0 snap-center overflow-hidden"
          >
            {near && (
              <>
                {/* Foto apaisada: arriba, casi entera, sobre una copia desenfocada que llena la pantalla */}
                {isLandscape(img) && (
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="64px"
                    className="scale-125 object-cover blur-2xl"
                  />
                )}
                <div
                  className={
                    isLandscape(img)
                      ? "absolute inset-x-0 top-0 h-[62%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_78%,transparent)]"
                      : "absolute inset-0"
                  }
                >
                  <Image
                    src={img.url}
                    alt={img.alt || `${name}, foto ${i + 1}`}
                    fill
                    priority={first && i === 0}
                    sizes="(min-width: 1024px) 720px, 160vw"
                    className="object-cover"
                    style={
                      active && i === photo
                        ? { animation: "drift 9s ease-out both" }
                        : undefined
                    }
                  />
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.92),rgba(0,0,0,.4)_32%,transparent_55%,transparent_82%,rgba(0,0,0,.6))]"
      />
      {burst > 0 && (
        <span
          key={burst}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-red-hi"
          style={{ animation: "burst .8s ease-out both" }}
        >
          <Heart filled className="size-32 drop-shadow-2xl" />
        </span>
      )}

      {/* Progreso de fotos */}
      {v.images.length > 1 && (
        <div className="absolute left-4 right-16 top-[calc(1.6rem+env(safe-area-inset-top))] flex gap-1">
          {v.images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={`Ver foto ${i + 1} de ${v.images.length}`}
              aria-current={i === photo}
              onClick={() => goTo(i)}
              className="group -my-4 flex-1 py-4"
            >
              <span className="block h-[3px] rounded-full bg-white/35 transition-colors group-aria-[current=true]:bg-white" />
            </button>
          ))}
        </div>
      )}

      {/* Acciones */}
      <div className="absolute bottom-36 right-3 flex flex-col items-center gap-4 [@media(max-height:600px)]:bottom-28 [@media(max-height:600px)]:gap-2">
        <button
          type="button"
          className={railBtn}
          aria-pressed={fav}
          onClick={() => favorites.toggle(v.id)}
        >
          <span className={`${railIcon} ${fav ? "!bg-red" : ""}`}>
            <Heart filled={fav} className="size-6" />
          </span>
          {fav ? "Guardado" : "Guardar"}
        </button>
        <button
          type="button"
          className={railBtn}
          aria-pressed={comparing}
          disabled={!comparing && compare.full}
          onClick={() => compare.toggle(v.id)}
        >
          <span className={`${railIcon} ${comparing ? "!bg-red" : ""}`}>
            <Compare className="size-6" />
          </span>
          {comparing ? "Elegido" : "Comparar"}
        </button>
        <button type="button" className={railBtn} onClick={share}>
          <span className={railIcon}>
            <Share className="size-6" />
          </span>
          {copied ? "Copiado" : "Enviar"}
        </button>
      </div>

      {/* Datos */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pb-5">
        <div className="pr-20">
          <p className="flex flex-wrap gap-1.5 text-sm font-semibold">
            {v.status !== "disponible" && (
              <span className="rounded bg-white px-2 py-1 leading-none text-ink">
                {statusLabel[v.status]}
              </span>
            )}
            {v.demo && (
              <span className="rounded bg-black/60 px-2 py-1 leading-none">
                Ejemplo
              </span>
            )}
          </p>
          <h2 className="display mt-2 text-[3.4rem] !leading-[0.84] text-white">
            {v.make} {v.model}
          </h2>
          <p className="mt-2 text-base leading-snug text-white/90">
            {v.year}, {formatKm(v.km)}, {fuelLabel[v.fuel].toLowerCase()},{" "}
            {transmissionLabel[v.transmission].toLowerCase()}
            {v.powerCv ? `, ${v.powerCv} CV` : ""}
          </p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight">
            {formatPrice(v.price)}
          </p>
        </div>
        <div className="pointer-events-auto mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={path}
            prefetch={active}
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-lg bg-white font-semibold text-ink"
          >
            Ver más <ArrowRight className="size-5" />
          </Link>
          <a
            href={whatsappUrl(whatsappMessages.vehicle(name, v.reference))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-lg bg-red font-semibold text-white"
          >
            <WhatsApp className="size-5" /> Preguntar
          </a>
        </div>
      </div>
    </article>
  );
}

/** Coches a pantalla completa: vertical para cambiar de coche, horizontal para ver sus fotos. */
export function Feed({ vehicles }: { vehicles: Vehicle[] }) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const total = vehicles.length;
  const { ids: comparing } = useCompare();

  const go = (dir: 1 | -1) =>
    ref.current?.scrollBy({
      top: dir * ref.current.clientHeight,
      behavior: "smooth",
    });

  useEffect(() => {
    // Con el foco dentro, las flechas ya desplazan el contenedor
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] flex justify-center bg-black lg:bottom-0">
      <h1 className="sr-only">Fotos de los coches</h1>
      <div
        ref={ref}
        tabIndex={-1}
        onScroll={(e) =>
          setIndex(
            Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight),
          )
        }
        className="no-scrollbar h-full w-full max-w-[480px] snap-y snap-mandatory overflow-y-auto overscroll-y-contain !outline-none"
      >
        {vehicles.map((v, i) => (
          <div key={v.id} className="h-full snap-start snap-always">
            <Slide
              v={v}
              active={i === index}
              near={Math.abs(i - index) <= 1}
              first={i === 0}
            />
          </div>
        ))}
        <div className="flex h-full snap-start snap-always flex-col justify-center bg-red p-6 text-white">
          <h2 className="display text-[clamp(4rem,20vw,6rem)] !leading-[0.84]">
            {total > 0 ? "Ya los has visto todos" : "Estamos subiendo los coches"}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/90">
            ¿No está el que quieres? Dinos cuál es y te lo buscamos.
          </p>
          <div className="mt-8 grid gap-3">
            <a
              href={whatsappUrl(whatsappMessages.aLaCarta)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-white font-semibold text-ink"
            >
              <WhatsApp className="size-5" /> Decirlo por WhatsApp
            </a>
            {total > 0 && (
              <button
                type="button"
                onClick={() =>
                  ref.current?.scrollTo({ top: 0, behavior: "smooth" })
                }
                className="min-h-14 rounded-lg bg-black/25 font-semibold"
              >
                Volver al primero
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Pista para quien no conoce este gesto; desaparece al pasar el primer coche */}
      {index === 0 && total > 1 && comparing.length === 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-[calc(4.4rem+env(safe-area-inset-top))] flex [@media(max-height:600px)]:top-[calc(3.9rem+env(safe-area-inset-top))] justify-center lg:hidden">
          <span className="hint-up flex items-center gap-2 rounded-full bg-black/65 px-4 py-2.5 text-[0.95rem] font-semibold max-[359px]:text-sm">
            <Chevron className="size-5 -rotate-90" /> Sube el dedo para ver otro coche
          </span>
        </p>
      )}

      <Link
        href="/vehiculos"
        aria-label="Salir de las fotos"
        className="absolute right-3 top-[calc(0.6rem+env(safe-area-inset-top))] inline-flex size-11 items-center justify-center rounded-full bg-black/45 text-white lg:right-6 lg:top-6"
      >
        <Close />
      </Link>
      <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Coche anterior"
          className="inline-flex size-14 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30"
        >
          <Chevron className="size-6 -rotate-90" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index >= total}
          aria-label="Coche siguiente"
          className="inline-flex size-14 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30"
        >
          <Chevron className="size-6 rotate-90" />
        </button>
      </div>
    </div>
  );
}
