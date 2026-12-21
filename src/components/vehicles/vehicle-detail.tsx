import Link from "next/link";
import { site } from "@/config/site";
import { breadcrumbJsonLd, carJsonLd } from "@/lib/seo/jsonld";
import { formatKm, formatNumber, formatPrice } from "@/lib/vehicles/format";
import {
  categoryLabel,
  drivetrainLabel,
  envLabelText,
  fuelLabel,
  transmissionLabel,
  vehicleFullName,
  vehicleName,
  type Vehicle,
} from "@/lib/vehicles/types";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Fuel,
  Gauge,
  Gearbox,
  Phone,
  WhatsApp,
} from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";
import { Gallery } from "./gallery";
import { StatusBadge } from "./status-badge";
import { toLite } from "@/lib/vehicles/lite";
import { parseLitres } from "@/lib/vehicles/consumption";
import { DetailActions } from "./card-actions";
import { FuelCost } from "./fuel-cost";
import { TrackView } from "./track-view";
import { VehicleCard } from "./vehicle-card";
import { VisitPlanner } from "./visit-planner";

function Spec({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3 last:border-b-0">
      <dt className="text-sm text-metal">{label}</dt>
      <dd className="text-right font-medium text-sm">{value}</dd>
    </div>
  );
}

function ContactCta({ v }: { v: Vehicle }) {
  const name = vehicleFullName(v);
  if (v.status === "vendido") {
    return (
      <div className="rounded-xl border border-white/15 p-5">
        <p className="font-medium">Este vehículo ya se ha vendido.</p>
        <p className="mt-2 text-sm text-metal">
          Te ayudamos a encontrar uno similar.
        </p>
        <a
          href={whatsappUrl(
            `¡Hola! He visto que el ${name} está vendido. ¿Tenéis algo parecido o podéis buscarme uno a la carta?`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-md bg-red font-semibold text-sm text-white hover:bg-red-hi"
        >
          <WhatsApp /> Buscar uno similar
        </a>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {v.status === "reservado" && (
        <p className="rounded-md border border-paper/30 p-4 text-sm">
          Este vehículo está <strong>reservado</strong>. Puedes consultarnos por
          si la reserva no se formaliza o por alternativas similares.
        </p>
      )}
      <a
        href={whatsappUrl(whatsappMessages.vehicle(name, v.reference))}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-14 items-center justify-center gap-3 rounded-md bg-red font-semibold text-white shadow-[0_14px_36px_-12px_rgba(201,31,44,.85)] transition-colors hover:bg-red-hi"
      >
        <WhatsApp className="size-5" /> Me interesa este coche
        <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
      <a
        href={telUrl}
        className="flex min-h-14 items-center justify-center gap-3 rounded-md border border-white/25 font-semibold text-sm transition-colors hover:border-white hover:bg-white/5"
      >
        <Phone className="size-5" /> Llamar al {site.phone.display}
      </a>
      <VisitPlanner
        car={vehicleName(v)}
        label="Ir a verlo a Peñaflor"
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-md border border-white/25 text-sm font-semibold transition-colors hover:border-white hover:bg-white/5"
      />
    </div>
  );
}

export function VehicleDetailView({
  v,
  related,
}: {
  v: Vehicle;
  related: Vehicle[];
}) {
  const name = vehicleFullName(v);
  const sold = v.status === "vendido";
  const litres = parseLitres(v.consumption);

  return (
    <>
      <TrackView id={v.id} />
      <div className="container-x pb-16 pt-16 sm:pt-28 lg:pt-36">
        {v.demo && (
          <p
            role="note"
            className="mb-3 rounded-md border-l-2 border-red bg-graphite px-3 py-2 text-xs text-metal sm:mb-6 sm:px-4 sm:py-3 sm:text-sm"
          >
            <strong className="text-paper">Vehículo de ejemplo.</strong>{" "}
            <span className="sm:hidden">No está a la venta.</span>
            <span className="hidden sm:inline">
              Esta ficha es una demostración de la web y no corresponde a un
              coche a la venta.
            </span>
          </p>
        )}
        <nav
          aria-label="Migas de pan"
          className="mb-6 hidden font-medium sm:block text-[0.8125rem] text-metal"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/vehiculos" className="hover:text-white">
                Vehículos
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-paper">
              {vehicleName(v)}
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Gallery
              id={v.id}
              images={v.images}
              video={v.video}
              title={name}
              sold={sold}
            />
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={v.status} />
                {v.demo && (
                  <span className="rounded-md border border-red bg-red/90 px-2.5 py-1 font-medium text-[0.8125rem] text-white">
                    Ejemplo
                  </span>
                )}
                <span className="rounded-md border border-white/20 px-2.5 py-1 font-medium text-[0.8125rem]">
                  {categoryLabel[v.category]}
                </span>
                {v.reference && (
                  <span className="font-medium text-[0.8125rem] text-mute">
                    Ref. {v.reference}
                  </span>
                )}
              </div>
              <h1 className="display mt-5 text-[clamp(4rem,17vw,6rem)] !leading-[0.84] text-white lg:text-[5.25rem]">
                {v.make} {v.model}
              </h1>
              <p className="mt-3 leading-relaxed text-paper/65">
                {[v.version, v.powerCv ? `${v.powerCv} CV` : null]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <p
                className={`mt-5 text-[2.6rem] font-bold leading-none tracking-tight ${sold ? "text-mute line-through" : "text-white"}`}
              >
                <span className="sr-only">Precio: </span>
                {formatPrice(v.price)}
              </p>
              {!sold &&
                v.previousPrice != null &&
                v.price != null &&
                v.previousPrice > v.price && (
                  <p className="mt-2 flex items-center gap-3 text-sm">
                    <span className="bg-red px-2 py-0.5 font-medium text-[0.8125rem] text-white">
                      Rebajado
                    </span>
                    <span className="text-metal line-through">
                      <span className="sr-only">Antes: </span>
                      {formatPrice(v.previousPrice)}
                    </span>
                  </p>
                )}

              <dl className="mt-8 grid grid-cols-2 border-y border-white/10 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {(
                  [
                    ["Año", String(v.year), Calendar],
                    ["Kilómetros", formatKm(v.km), Gauge],
                    ["Combustible", fuelLabel[v.fuel], Fuel],
                    ["Cambio", transmissionLabel[v.transmission], Gearbox],
                  ] as const
                ).map(([k, val, Icon], i) => (
                  <div
                    key={k}
                    className={`flex flex-col items-center gap-2 px-2 py-5 text-center ${i % 2 === 1 ? "border-l border-white/10" : ""} ${i > 1 ? "border-t border-white/10 sm:border-t-0 lg:border-t xl:border-t-0" : ""} sm:border-l sm:first:border-l-0 lg:border-l-0 lg:[&:nth-child(even)]:border-l xl:border-l xl:first:border-l-0`}
                  >
                    <Icon className="size-6 text-paper/80" />
                    <dt className="sr-only">{k}</dt>
                    <dd className="text-sm font-semibold">{val}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <DetailActions
                  id={v.id}
                  title={name}
                  path={`/vehiculos/${v.slug}`}
                />
              </div>
              <div className="mt-3 lg:mt-6">
                <ContactCta v={v} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <section
            aria-labelledby="specs"
            className="rounded-xl border border-white/10 bg-graphite p-6 sm:p-7 lg:col-span-5"
          >
            <h2 id="specs" className="display text-[2rem]">
              Especificaciones
            </h2>
            <dl className="mt-4">
              <Spec label="Marca" value={v.make} />
              <Spec label="Modelo" value={v.model} />
              <Spec label="Versión" value={v.version} />
              <Spec label="Año" value={v.year} />
              <Spec label="Kilómetros" value={formatKm(v.km)} />
              <Spec label="Combustible" value={fuelLabel[v.fuel]} />
              <Spec label="Cambio" value={transmissionLabel[v.transmission]} />
              <Spec
                label="Potencia"
                value={v.powerCv ? `${v.powerCv} CV` : null}
              />
              <Spec
                label="Cilindrada"
                value={
                  v.displacementCc
                    ? `${formatNumber(v.displacementCc)} cc`
                    : null
                }
              />
              <Spec
                label="Etiqueta ambiental"
                value={v.envLabel ? envLabelText[v.envLabel] : null}
              />
              <Spec label="Puertas" value={v.doors} />
              <Spec label="Plazas" value={v.seats} />
              <Spec label="Color" value={v.color} />
              <Spec
                label="Tracción"
                value={v.drivetrain ? drivetrainLabel[v.drivetrain] : null}
              />
              <Spec label="Consumo homologado" value={v.consumption} />
            </dl>
          </section>

          <div className="min-w-0 space-y-12 lg:col-span-6 lg:col-start-7">
            {v.description && (
              <section aria-labelledby="desc">
                <h2 id="desc" className="display text-[2.5rem]">
                  Descripción
                </h2>
                <div className="mt-6 whitespace-pre-line leading-relaxed text-paper/85">
                  {v.description}
                </div>
              </section>
            )}
            {v.equipment.length > 0 && (
              <section aria-labelledby="equip">
                <h2 id="equip" className="display text-[2.5rem]">
                  Equipamiento
                </h2>
                <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
                  {v.equipment.map((e) => (
                    <li
                      key={e}
                      className="flex items-start gap-3 border-b border-white/10 py-3 text-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-3 w-[3px] shrink-0 -skew-x-[20deg] bg-red"
                      />
                      {e}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {v.history && (
              <section aria-labelledby="hist">
                <h2 id="hist" className="display text-[2.5rem]">
                  Historial y mantenimiento
                </h2>
                <p className="mt-6 whitespace-pre-line leading-relaxed text-paper/85">
                  {v.history}
                </p>
              </section>
            )}
            {litres && !sold && <FuelCost litres={litres} />}
          </div>
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby="related"
            className="mt-16 border-t border-white/10 pt-12"
          >
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2
                id="related"
                className="display text-[clamp(2.8rem,6vw,4rem)]"
              >
                Otros vehículos
              </h2>
              <Link
                href="/vehiculos"
                className="hidden items-center gap-2 font-medium text-xs hover:text-red sm:inline-flex"
              >
                <ArrowLeft /> Todo el stock
              </Link>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}>
                  <VehicleCard v={toLite(r)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* CTA fijo en móvil: reserva espacio para no tapar contenido */}
      <div aria-hidden="true" className="h-24 lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-metal">{vehicleName(v)}</p>
            <p
              className={`text-lg font-bold ${sold ? "text-mute line-through" : ""}`}
            >
              {formatPrice(v.price)}
            </p>
          </div>
          {sold ? (
            <Link
              href="/vehiculos"
              className="flex min-h-12 items-center rounded-md border border-white/25 px-4 font-medium text-[0.8125rem]"
            >
              Ver stock
            </Link>
          ) : (
            <>
              <a
                href={telUrl}
                aria-label={`Llamar al ${site.phone.display}`}
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg ring-1 ring-white/25"
              >
                <Phone className="size-5" />
              </a>
              <a
                href={whatsappUrl(whatsappMessages.vehicle(name, v.reference))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center gap-2 rounded-lg bg-red px-5 font-semibold text-white"
              >
                <WhatsApp className="size-5" /> Me interesa
              </a>
            </>
          )}
        </div>
      </div>

      <JsonLd
        data={[
          ...(v.demo ? [] : [carJsonLd(v)]),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Vehículos", path: "/vehiculos" },
            { name: vehicleName(v), path: `/vehiculos/${v.slug}` },
          ]),
        ]}
      />
    </>
  );
}
