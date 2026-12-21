"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteVehicleAction, quickUpdateAction } from "@/app/admin/actions";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  STATUSES,
  statusLabel,
  visibilityLabel,
  vehicleFullName,
  type Status,
  type Vehicle,
} from "@/lib/vehicles/types";
import { btn, inputCls } from "./ui";

function Row({ v }: { v: Vehicle }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Error");
      router.refresh();
    });

  const cover = v.images[0];
  return (
    <li
      className={`border border-white/10 bg-graphite p-3 sm:p-4 ${pending ? "opacity-60" : ""}`}
    >
      <div className="flex gap-3 sm:gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden bg-anthracite sm:h-24 sm:w-32">
          {cover ? (
            <Image
              src={cover.url}
              alt=""
              fill
              sizes="128px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-[0.6rem] uppercase text-mute">
              Sin foto
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[0.65rem] uppercase">
            <span
              className={`px-2 py-0.5 font-medium ${
                v.visibility === "publicado"
                  ? "bg-paper text-ink"
                  : v.visibility === "borrador"
                    ? "border border-white/30"
                    : "bg-anthracite text-mute"
              }`}
            >
              {visibilityLabel[v.visibility]}
            </span>
            {v.featured && (
              <span className="font-medium text-red">★ Destacado</span>
            )}
            {v.reference && (
              <span className="font-medium text-mute">Ref. {v.reference}</span>
            )}
          </div>
          <p className="mt-1 truncate font-medium">{vehicleFullName(v)}</p>
          <p className="mt-0.5 font-medium text-xs text-metal">
            {v.year} · {formatKm(v.km)} · {formatPrice(v.price)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`st-${v.id}`}>
          Estado
        </label>
        <select
          id={`st-${v.id}`}
          className={`${inputCls} h-10 w-auto text-sm`}
          value={v.status}
          disabled={pending}
          onChange={(e) =>
            run(() =>
              quickUpdateAction({ id: v.id, status: e.target.value as Status }),
            )
          }
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel[s]}
            </option>
          ))}
        </select>
        <Link href={`/admin/vehiculos/${v.id}`} className={btn.small}>
          Editar
        </Link>
        {v.visibility !== "publicado" && (
          <button
            type="button"
            disabled={pending}
            className={btn.small}
            onClick={() =>
              run(() =>
                quickUpdateAction({ id: v.id, visibility: "publicado" }),
              )
            }
          >
            Publicar
          </button>
        )}
        {v.visibility === "publicado" && (
          <Link
            href={`/vehiculos/${v.slug}`}
            target="_blank"
            className={btn.small}
          >
            Ver ficha
          </Link>
        )}
        <Link href={`/admin/vehiculos/${v.id}/cartel`} className={btn.small}>
          Cartel con QR
        </Link>
        {cover && (
          <a href={`/api/admin/historia/${v.id}`} className={btn.small}>
            Imagen para Instagram
          </a>
        )}
        <button
          type="button"
          disabled={pending}
          className={btn.small}
          onClick={() =>
            run(() => quickUpdateAction({ id: v.id, featured: !v.featured }))
          }
        >
          {v.featured ? "Quitar destacado" : "Destacar"}
        </button>
        {v.visibility !== "archivado" ? (
          <button
            type="button"
            disabled={pending}
            className={btn.small}
            onClick={() =>
              run(() =>
                quickUpdateAction({ id: v.id, visibility: "archivado" }),
              )
            }
          >
            Archivar
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            className={btn.small}
            onClick={() =>
              run(() => quickUpdateAction({ id: v.id, visibility: "borrador" }))
            }
          >
            Desarchivar
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          className={`${btn.small} text-red-hi`}
          onClick={() => setConfirming((c) => !c)}
        >
          Eliminar
        </button>
      </div>

      {confirming && (
        <div
          className="mt-3 border border-red/50 p-3"
          role="group"
          aria-label="Confirmar eliminación"
        >
          <p className="text-sm">
            Se borrará el vehículo y sus fotos de forma{" "}
            <strong>permanente</strong>. Si solo se ha vendido, usa el estado
            «Vendido» o «Archivar». Escribe <strong>ELIMINAR</strong> para
            confirmar:
          </p>
          <div className="mt-2 flex gap-2">
            <input
              className={`${inputCls} h-10`}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              aria-label="Escribe ELIMINAR"
              autoCapitalize="characters"
            />
            <button
              type="button"
              disabled={confirmText !== "ELIMINAR" || pending}
              className={`${btn.small} border-red text-red-hi`}
              onClick={() => run(() => deleteVehicleAction(v.id, confirmText))}
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-hi">
          {error}
        </p>
      )}
    </li>
  );
}

export function AdminVehicleList({ vehicles }: { vehicles: Vehicle[] }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"activos" | "archivado">("activos");
  const list = vehicles
    .filter((v) =>
      tab === "archivado"
        ? v.visibility === "archivado"
        : v.visibility !== "archivado",
    )
    .filter((v) =>
      `${vehicleFullName(v)} ${v.reference ?? ""}`
        .toLowerCase()
        .includes(q.toLowerCase()),
    );

  if (vehicles.length === 0) {
    return (
      <div className="border border-dashed border-white/20 p-10 text-center">
        <p className="display text-3xl">Aún no hay vehículos</p>
        <p className="mt-2 text-sm text-metal">
          Añade el primero: fotos, datos y precio. Puedes guardarlo como
          borrador.
        </p>
        <Link href="/admin/vehiculos/nuevo" className={`${btn.primary} mt-6`}>
          + Añadir vehículo
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          className={`${inputCls} max-w-xs`}
          placeholder="Buscar marca, modelo o referencia"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Buscar"
        />
        <div role="tablist" className="flex">
          {(["activos", "archivado"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              type="button"
              onClick={() => setTab(t)}
              className="min-h-12 border border-white/15 px-4 font-medium text-xs aria-selected:bg-paper aria-selected:text-ink"
            >
              {t === "activos" ? "Activos" : "Archivados"}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid gap-3">
        {list.map((v) => (
          <Row key={v.id} v={v} />
        ))}
      </ul>
      {list.length === 0 && (
        <p className="text-sm text-mute">No hay vehículos en esta vista.</p>
      )}
    </>
  );
}
