import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  categoryLabel,
  envLabelText,
  fuelLabel,
  statusLabel,
  transmissionLabel,
  vehicleFullName,
  type Vehicle,
} from "@/lib/vehicles/types";
import { CardActions } from "./card-actions";

const statusTone: Record<Vehicle["status"], string> = {
  disponible: "bg-white text-ink",
  reservado: "bg-paper text-ink",
  vendido: "bg-red text-white",
  proximamente: "bg-white/90 text-ink",
};

const tag = "rounded px-2 py-1 text-xs font-semibold leading-none";

/**
 * Tarjeta de vehículo: la foto manda y el nombre y el precio van sobre ella.
 *  - `compact`: versión pequeña para la cuadrícula de dos columnas en móvil.
 *  - `morph`: la foto se transforma en la portada de la ficha al entrar. Solo puede haber
 *    una tarjeta con `morph` por coche y página.
 */
export function VehicleCard({
  v,
  priority = false,
  compact = false,
  morph = true,
  sizes = "(min-width: 1280px) 28vw, (min-width: 1024px) 36vw, (min-width: 640px) 50vw, 100vw",
}: {
  v: Vehicle;
  priority?: boolean;
  compact?: boolean;
  morph?: boolean;
  sizes?: string;
}) {
  const cover = v.images[0];
  const sold = v.status === "vendido";
  const name = vehicleFullName(v);
  const discounted =
    v.previousPrice != null &&
    v.price != null &&
    v.previousPrice > v.price &&
    !sold;

  const photo = cover ? (
    <Image
      src={cover.url}
      alt={cover.alt || `${name} ${v.year}`}
      fill
      priority={priority}
      sizes={compact ? "50vw" : sizes}
      className={`object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${
        sold ? "grayscale" : ""
      }`}
    />
  ) : (
    <div className="flex h-full items-center justify-center text-xs font-medium text-white/40">
      Fotos próximamente
    </div>
  );

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-graphite text-paper ring-1 ring-white/10 transition-shadow duration-500 hover:ring-white/25">
      <div
        className={`relative overflow-hidden bg-anthracite ${compact ? "aspect-square" : "aspect-[1/1.08]"}`}
      >
        {morph ? (
          <ViewTransition name={`coche-${v.id}`} share="morph" default="none">
            <div className="absolute inset-0">{photo}</div>
          </ViewTransition>
        ) : (
          photo
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5 pr-16">
          {v.status !== "disponible" && (
            <span className={`${tag} ${statusTone[v.status]}`}>
              {statusLabel[v.status]}
            </span>
          )}
          {discounted && (
            <span className={`${tag} bg-red text-white`}>Rebajado</span>
          )}
          {v.demo && (
            <span className={`${tag} bg-ink/80 text-white`}>Ejemplo</span>
          )}
        </div>
        {!compact && (
          <div className="absolute right-3 top-3">
            <CardActions id={v.id} title={name} />
          </div>
        )}

        <div
          className={`absolute inset-x-0 bottom-0 ${compact ? "p-3" : "p-4 sm:p-5"}`}
        >
          <h3
            className={`display text-white ${compact ? "text-2xl" : "text-[2.5rem]"}`}
          >
            <Link
              href={`/vehiculos/${v.slug}`}
              // Precarga la ficha completa: se abre al instante y la foto se transforma
              prefetch
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-red-hi"
            >
              {v.make} {v.model}
            </Link>
          </h3>
          {!compact && (
            <p className="mt-1.5 line-clamp-1 text-sm text-white/70">
              {v.version || categoryLabel[v.category]}
            </p>
          )}
          <p
            className={`flex flex-wrap items-baseline gap-x-2 ${compact ? "mt-1" : "mt-3"}`}
          >
            <span className="sr-only">Precio: </span>
            <span
              className={`font-bold tracking-tight ${compact ? "text-base" : "text-[1.65rem] leading-none"} ${sold ? "text-white/50 line-through" : "text-white"}`}
            >
              {formatPrice(v.price)}
            </span>
            {discounted && !compact && (
              <span className="text-sm text-white/60 line-through">
                <span className="sr-only">Antes: </span>
                {formatPrice(v.previousPrice)}
              </span>
            )}
          </p>
        </div>
      </div>

      {compact ? (
        <p className="px-3 py-2.5 text-xs text-paper/65">
          {v.year}, {formatKm(v.km)}
        </p>
      ) : (
        <dl className="grid grid-cols-[auto_1fr_auto_auto] text-[0.8125rem] text-paper/80">
          {[
            ["Año", String(v.year)],
            ["Kilómetros", formatKm(v.km)],
            [
              "Combustible",
              v.envLabel && v.envLabel !== "sin_etiqueta"
                ? `${fuelLabel[v.fuel]} ${envLabelText[v.envLabel]}`
                : fuelLabel[v.fuel],
            ],
            [
              "Cambio",
              v.transmission === "automatico"
                ? "Auto."
                : transmissionLabel[v.transmission],
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="border-l border-white/10 px-2.5 py-3.5 text-center first:border-l-0 sm:px-3"
            >
              <dt className="sr-only">{label}</dt>
              <dd className="truncate">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
