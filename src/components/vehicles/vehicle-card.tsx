import Image from "next/image";
import Link from "next/link";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  categoryLabel,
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

/** Tarjeta de vehículo oscura: foto grande, marca y modelo, datos clave y precio en rojo. */
export function VehicleCard({
  v,
  priority = false,
}: {
  v: Vehicle;
  priority?: boolean;
}) {
  const cover = v.images[0];
  const sold = v.status === "vendido";
  const name = vehicleFullName(v);
  const href = `/vehiculos/${v.slug}`;
  const discounted =
    v.previousPrice != null &&
    v.price != null &&
    v.previousPrice > v.price &&
    !sold;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-graphite text-paper ring-1 ring-white/10 transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-24px_rgba(0,0,0,.9)] hover:ring-white/20">
      <div className="relative aspect-[4/3] overflow-hidden bg-anthracite">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt || `${name} ${v.year}`}
            fill
            priority={priority}
            sizes="(min-width: 1536px) 28vw, (min-width: 1024px) 36vw, (min-width: 640px) 50vw, 100vw"
            className={`object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05] ${
              sold ? "grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-medium text-xs text-white/40">
            Fotos próximamente
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-graphite/80 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {v.status !== "disponible" && (
            <span
              className={`rounded-md px-2.5 py-1 text-[0.8125rem] font-medium shadow-sm ${statusTone[v.status]}`}
            >
              {statusLabel[v.status]}
            </span>
          )}
          {discounted && (
            <span className="rounded-md bg-red px-2.5 py-1 font-medium text-[0.8125rem] text-white shadow-sm">
              Rebajado
            </span>
          )}
          {v.demo && (
            <span className="rounded-md bg-ink/80 px-2.5 py-1 font-medium text-[0.8125rem] text-white shadow-sm backdrop-blur">
              Ejemplo
            </span>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <CardActions id={v.id} title={name} path={href} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-tight tracking-tight text-white">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {v.make} {v.model}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-paper/50">
          {v.version || categoryLabel[v.category]}
        </p>

        <dl className="mt-4 flex flex-wrap gap-1.5 text-[0.8125rem] text-paper/70">
          {[
            ["Año", String(v.year)],
            ["Kilómetros", formatKm(v.km)],
            ["Combustible", fuelLabel[v.fuel]],
            ["Cambio", transmissionLabel[v.transmission]],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md bg-white/[.06] px-2 py-1">
              <dt className="sr-only">{label}</dt>
              <dd className="whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <p className="flex flex-col">
            {discounted && (
              <span className="text-sm font-medium text-paper/40 line-through">
                <span className="sr-only">Antes: </span>
                {formatPrice(v.previousPrice)}
              </span>
            )}
            <span>
              <span className="sr-only">Precio: </span>
              <span
                className={`text-[1.6rem] font-bold leading-none tracking-tight ${sold ? "text-paper/35 line-through" : "text-red-hi"}`}
              >
                {formatPrice(v.price)}
              </span>
            </span>
          </p>
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-white/[.07] text-white ring-1 ring-white/10 transition-colors group-hover:bg-red group-hover:ring-red"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4 transition-transform group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
