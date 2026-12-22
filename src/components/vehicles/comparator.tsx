"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { compareRows } from "@/lib/vehicles/compare";
import { formatPrice } from "@/lib/vehicles/format";
import { vehicleFullName, vehicleName, type Vehicle } from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { Check, Close, WhatsApp } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { useCompare } from "./saved";

export function Comparator({ vehicles }: { vehicles: Vehicle[] }) {
  const { ids, max, toggle, replace } = useCompare();
  const [picking, setPicking] = useState(false);
  const cars = ids
    .map((id) => vehicles.find((v) => v.id === id))
    .filter((v): v is Vehicle => v != null);
  const canAdd = cars.length < max && vehicles.length > cars.length;
  const rows = compareRows(cars);
  const cols = {
    gridTemplateColumns: `repeat(${cars.length + (canAdd ? 1 : 0)}, minmax(0, 1fr))`,
  };

  return (
    <>
      <p className="mt-4 max-w-md text-metal">
        {cars.length < 2
          ? "Elige dos o tres coches y míralos lado a lado."
          : "Marcamos en rojo el mejor dato de cada fila."}
      </p>

      <div className="mt-7 grid gap-2 sm:gap-4" style={cols}>
        {cars.map((v) => (
          <div key={v.id} className="relative">
            <Link href={`/vehiculos/${v.slug}`} className="block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-graphite sm:aspect-[4/3]">
                {v.images[0] && (
                  <Image
                    src={v.images[0].url}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>
              <p className="display mt-3 text-[1.6rem] sm:text-4xl">
                {vehicleName(v)}
              </p>
            </Link>
            <button
              type="button"
              onClick={() => toggle(v.id)}
              aria-label={`Quitar ${vehicleName(v)}`}
              className="absolute right-1.5 top-1.5 inline-flex size-11 items-center justify-center rounded-full bg-ink/70"
            >
              <Close className="size-4" />
            </button>
          </div>
        ))}
        {canAdd && (
          <button
            type="button"
            onClick={() => setPicking(true)}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/25 p-2 text-center text-sm font-semibold text-paper/75 hover:border-white/60 hover:text-white sm:aspect-[4/3]"
          >
            <span aria-hidden="true" className="text-3xl font-light leading-none">
              +
            </span>
            Añadir coche
          </button>
        )}
      </div>

      {cars.length > 0 && (
        <table className="mt-8 w-full table-fixed border-collapse">
          <caption className="sr-only">Comparación de datos</caption>
          <thead className="sr-only">
            <tr>
              {cars.map((v) => (
                <th key={v.id} scope="col">
                  {vehicleFullName(v)}
                </th>
              ))}
            </tr>
          </thead>
          {rows.map((r) => (
            <tbody key={r.label} className="border-t border-white/10">
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={cars.length + (canAdd ? 1 : 0)}
                  className="pt-3 text-left text-xs font-medium text-metal"
                >
                  {r.label}
                </th>
              </tr>
              <tr>
                {r.values.map((val, i) => (
                  <td
                    key={cars[i].id}
                    className={`break-words pb-3 pr-2 pt-1 align-top font-semibold sm:text-lg ${r.best.includes(i) ? "text-red-hi" : ""}`}
                  >
                    {val ?? <span className="text-mute">Sin dato</span>}
                    {r.best.includes(i) && (
                      <>
                        <Check className="ml-1 inline size-4" />
                        <span className="sr-only"> (mejor dato)</span>
                      </>
                    )}
                  </td>
                ))}
                {canAdd && <td />}
              </tr>
            </tbody>
          ))}
        </table>
      )}

      {cars.length > 1 && (
        <a
          href={whatsappUrl(
            whatsappMessages.shortlist(
              cars.map((v) => `${vehicleFullName(v)}, ${formatPrice(v.price)}`),
            ),
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-red px-6 font-semibold text-white hover:bg-red-hi sm:inline-flex"
        >
          <WhatsApp className="size-5" /> Estoy entre estos, ayudadme
        </a>
      )}

      <Sheet
        open={picking}
        onClose={() => setPicking(false)}
        title="Añadir coche"
      >
        <ul className="grid gap-2">
          {vehicles
            .filter((v) => !ids.includes(v.id))
            .map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => {
                    // Se parte de los que siguen en stock: uno vendido no debe ocupar hueco
                    replace([...cars.map((c) => c.id), v.id]);
                    setPicking(false);
                  }}
                  className="flex w-full items-center gap-4 rounded-lg bg-ink p-2 text-left ring-1 ring-white/10 hover:ring-white/40"
                >
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-anthracite">
                    {v.images[0] && (
                      <Image
                        src={v.images[0].url}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {vehicleName(v)}
                    </span>
                    <span className="block text-sm text-metal">
                      {v.year}, {formatPrice(v.price)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </Sheet>
    </>
  );
}
