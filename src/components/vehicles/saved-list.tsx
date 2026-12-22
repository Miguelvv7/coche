"use client";

import { formatPrice } from "@/lib/vehicles/format";
import { vehicleFullName, type Vehicle } from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";
import { Swipe, WhatsApp } from "@/components/ui/icons";
import { useFavorites, useRecents } from "./saved";
import { VehicleCard } from "./vehicle-card";

export function SavedList({ vehicles }: { vehicles: Vehicle[] }) {
  const { favs } = useFavorites();
  const { ids: recentIds } = useRecents();
  const byId = new Map(vehicles.map((v) => [v.id, v]));
  const pick = (ids: string[]) =>
    ids.map((id) => byId.get(id)).filter((v): v is Vehicle => v != null);
  const saved = pick(favs);
  const recents = pick(recentIds).filter((v) => !favs.includes(v.id));

  return (
    <>
      <h1 className="display text-[clamp(3.8rem,13vw,6.5rem)]">Mis guardados</h1>
      {saved.length === 0 ? (
        <div className="mt-6">
          <p className="max-w-md text-lg leading-relaxed text-metal">
            Aún no has guardado ninguno. Toca «Guardar» en el coche que te guste
            y lo tendrás aquí. No hace falta registrarse.
          </p>
          <div className="mt-7 grid gap-3 sm:flex">
            <ButtonLink
              href="/descubrir"
              className="min-h-14"
              icon={<Swipe className="size-5" />}
            >
              Ver las fotos
            </ButtonLink>
            <ButtonLink href="/vehiculos" variant="ghost" className="min-h-14">
              Ver todos los coches
            </ButtonLink>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((v) => (
              <li key={v.id}>
                <VehicleCard v={v} />
              </li>
            ))}
          </ul>
          <ButtonLink
            href={whatsappUrl(
              whatsappMessages.shortlist(
                saved.map(
                  (v) =>
                    `${vehicleFullName(v)} (${v.year}), ${formatPrice(v.price)}${v.reference ? `, ref. ${v.reference}` : ""}`,
                ),
              ),
            )}
            external
            className="mt-6 min-h-14 w-full sm:w-auto"
            icon={<WhatsApp className="size-5" />}
          >
            {saved.length === 1
              ? "Preguntar por este coche"
              : `Preguntar por los ${saved.length}`}
          </ButtonLink>
        </>
      )}

      {recents.length > 0 && (
        <section aria-labelledby="vistos" className="mt-16">
          <h2 id="vistos" className="display text-[2.5rem]">
            Vistos hace poco
          </h2>
          <ul className="no-scrollbar -mx-4 mt-5 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4">
            {recents.map((v) => (
              <li key={v.id} className="w-44 shrink-0 snap-start">
                <VehicleCard v={v} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
