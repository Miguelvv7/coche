"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { saveVehicleAction } from "@/app/admin/actions";
import {
  CATEGORIES,
  categoryLabel,
  DRIVETRAINS,
  drivetrainLabel,
  ENV_LABELS,
  envLabelText,
  FUELS,
  fuelLabel,
  STATUSES,
  statusLabel,
  TRANSMISSIONS,
  transmissionLabel,
  type Vehicle,
  type VehicleInput,
  type Visibility,
} from "@/lib/vehicles/types";
import { ImageUploader, VideoUploader } from "./media-uploader";
import { btn, FieldWrap, Input, inputCls } from "./ui";

type FormState = Omit<
  VehicleInput,
  | "price"
  | "previousPrice"
  | "year"
  | "km"
  | "powerCv"
  | "displacementCc"
  | "doors"
  | "seats"
  | "equipment"
> & {
  price: string;
  previousPrice: string;
  year: string;
  km: string;
  powerCv: string;
  displacementCc: string;
  doors: string;
  seats: string;
  equipment: string;
};

const s = (n: number | null | undefined) =>
  n === null || n === undefined ? "" : String(n);

function toState(v?: Vehicle): FormState {
  return {
    make: v?.make ?? "",
    model: v?.model ?? "",
    version: v?.version ?? null,
    reference: v?.reference ?? null,
    category: v?.category ?? "ocasion",
    status: v?.status ?? "disponible",
    visibility: v?.visibility ?? "borrador",
    featured: v?.featured ?? false,
    price: s(v?.price),
    previousPrice: s(v?.previousPrice),
    year: s(v?.year),
    km: s(v?.km),
    fuel: v?.fuel ?? "diesel",
    transmission: v?.transmission ?? "manual",
    powerCv: s(v?.powerCv),
    displacementCc: s(v?.displacementCc),
    envLabel: v?.envLabel ?? null,
    doors: s(v?.doors),
    seats: s(v?.seats),
    color: v?.color ?? null,
    drivetrain: v?.drivetrain ?? null,
    consumption: v?.consumption ?? null,
    equipment: (v?.equipment ?? []).join("\n"),
    history: v?.history ?? null,
    description: v?.description ?? null,
    images: v?.images ?? [],
    video: v?.video ?? null,
    publishedAt: v?.publishedAt ?? null,
  };
}

/** Convierte "12.500" o "12 500 €" en 12500. Vacío → null. */
const toInt = (x: string): number | null => {
  const clean = x.replace(/[^\d]/g, "");
  return clean === "" ? null : Number.parseInt(clean, 10);
};
const textOrNull = (x: string | null) =>
  x && x.trim() !== "" ? x.trim() : null;

function toPayload(f: FormState, visibility: Visibility) {
  return {
    ...f,
    visibility,
    version: textOrNull(f.version),
    reference: textOrNull(f.reference),
    color: textOrNull(f.color),
    consumption: textOrNull(f.consumption),
    history: textOrNull(f.history),
    description: textOrNull(f.description),
    price: toInt(f.price),
    previousPrice: toInt(f.previousPrice),
    year: toInt(f.year) ?? 0,
    km: toInt(f.km) ?? -1,
    powerCv: toInt(f.powerCv),
    displacementCc: toInt(f.displacementCc),
    doors: toInt(f.doors),
    seats: toInt(f.seats),
    equipment: f.equipment
      .split("\n")
      .map((l) => l.replace(/^[-•*·\s]+/, "").trim())
      .filter(Boolean),
  };
}

function Section({
  title,
  children,
  hint,
}: {
  title: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <section className="border border-white/10 bg-graphite p-4 sm:p-6">
      <h2 className="display text-2xl">{title}</h2>
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Select<T extends string>({
  id,
  value,
  options,
  labels,
  onChange,
  empty,
}: {
  id: string;
  value: T | null;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (v: T | null) => void;
  empty?: string;
}) {
  return (
    <select
      id={id}
      className={inputCls}
      value={value ?? ""}
      onChange={(e) => onChange((e.target.value || null) as T | null)}
    >
      {empty !== undefined && <option value="">{empty}</option>}
      {options.map((o) => (
        <option key={o} value={o}>
          {labels[o]}
        </option>
      ))}
    </select>
  );
}

export function VehicleForm({
  vehicle,
  directVideoUpload,
}: {
  vehicle?: Vehicle;
  directVideoUpload: boolean;
}) {
  const router = useRouter();
  const [f, setF] = useState<FormState>(() => toState(vehicle));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  // Carpeta de archivos: el id del vehículo o una clave temporal para los nuevos
  const [vehicleKey] = useState(
    () => vehicle?.id ?? `nuevo-${crypto.randomUUID()}`,
  );

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setDirty(true);
  };

  // Aviso al salir con cambios sin guardar
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const save = (visibility: Visibility) =>
    start(async () => {
      setMessage(null);
      const res = await saveVehicleAction(
        vehicle?.id ?? null,
        toPayload(f, visibility),
      );
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setMessage({ type: "error", text: res.error });
        document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
        return;
      }
      setErrors({});
      setDirty(false);
      setF((prev) => ({ ...prev, visibility }));
      if (!vehicle) {
        router.replace(`/admin/vehiculos/${res.id}?guardado=1`);
      } else {
        setMessage({
          type: "ok",
          text:
            visibility === "publicado" ? "Guardado y publicado." : "Guardado.",
        });
        router.refresh();
      }
    });

  const err = (k: string) => errors[k];
  const id = (k: string) => `f-${k}`;
  const isPublished = f.visibility === "publicado";
  const altBase = [f.make, f.model].filter(Boolean).join(" ") || "Foto";

  return (
    <form
      className="space-y-6 pb-32"
      onSubmit={(e) => {
        e.preventDefault();
        save(isPublished ? "publicado" : "borrador");
      }}
      noValidate
    >
      <Section
        title="Fotos"
        hint="La primera foto es la portada. Puedes reordenarlas."
      >
        <ImageUploader
          vehicleKey={vehicleKey}
          images={f.images}
          altBase={altBase}
          error={err("images")}
          onChange={(next) => {
            setF((prev) => ({
              ...prev,
              images: typeof next === "function" ? next(prev.images) : next,
            }));
            setDirty(true);
          }}
        />
      </Section>

      <Section title="Datos principales">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrap id={id("make")} label="Marca" required error={err("make")}>
            <Input
              id={id("make")}
              value={f.make}
              onChange={(e) => set("make", e.target.value)}
              invalid={!!err("make")}
              placeholder="Ej.: Audi"
              autoCapitalize="words"
            />
          </FieldWrap>
          <FieldWrap
            id={id("model")}
            label="Modelo"
            required
            error={err("model")}
          >
            <Input
              id={id("model")}
              value={f.model}
              onChange={(e) => set("model", e.target.value)}
              invalid={!!err("model")}
              placeholder="Ej.: Q5"
            />
          </FieldWrap>
          <FieldWrap id={id("version")} label="Versión" error={err("version")}>
            <Input
              id={id("version")}
              value={f.version ?? ""}
              onChange={(e) => set("version", e.target.value)}
              placeholder="Ej.: 2.0 TDI S line quattro"
            />
          </FieldWrap>
          <FieldWrap
            id={id("reference")}
            label="Referencia interna"
            hint="Opcional. Aparece en la ficha y en el mensaje de WhatsApp."
            error={err("reference")}
          >
            <Input
              id={id("reference")}
              value={f.reference ?? ""}
              onChange={(e) => set("reference", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap
            id={id("category")}
            label="Categoría"
            required
            error={err("category")}
          >
            <Select
              id={id("category")}
              value={f.category}
              options={CATEGORIES}
              labels={categoryLabel}
              onChange={(v) => v && set("category", v)}
            />
          </FieldWrap>
          <FieldWrap
            id={id("price")}
            label="Precio (€)"
            hint="Déjalo vacío para mostrar «Consultar precio»."
            error={err("price")}
          >
            <Input
              id={id("price")}
              inputMode="numeric"
              value={f.price}
              onChange={(e) => set("price", e.target.value)}
              invalid={!!err("price")}
              placeholder="Ej.: 18900"
            />
          </FieldWrap>
          <FieldWrap
            id={id("previousPrice")}
            label="Precio anterior (€)"
            hint="Solo si el coche está rebajado de verdad. Se muestra tachado."
            error={err("previousPrice")}
          >
            <Input
              id={id("previousPrice")}
              inputMode="numeric"
              value={f.previousPrice}
              onChange={(e) => set("previousPrice", e.target.value)}
              invalid={!!err("previousPrice")}
            />
          </FieldWrap>
          <FieldWrap id={id("year")} label="Año" required error={err("year")}>
            <Input
              id={id("year")}
              inputMode="numeric"
              value={f.year}
              onChange={(e) => set("year", e.target.value)}
              invalid={!!err("year")}
              placeholder="Ej.: 2021"
              maxLength={4}
            />
          </FieldWrap>
          <FieldWrap
            id={id("km")}
            label="Kilómetros"
            required
            error={err("km")}
          >
            <Input
              id={id("km")}
              inputMode="numeric"
              value={f.km}
              onChange={(e) => set("km", e.target.value)}
              invalid={!!err("km")}
              placeholder="Ej.: 45000"
            />
          </FieldWrap>
          <FieldWrap id={id("fuel")} label="Combustible" required>
            <Select
              id={id("fuel")}
              value={f.fuel}
              options={FUELS}
              labels={fuelLabel}
              onChange={(v) => v && set("fuel", v)}
            />
          </FieldWrap>
          <FieldWrap id={id("transmission")} label="Cambio" required>
            <Select
              id={id("transmission")}
              value={f.transmission}
              options={TRANSMISSIONS}
              labels={transmissionLabel}
              onChange={(v) => v && set("transmission", v)}
            />
          </FieldWrap>
        </div>
      </Section>

      <Section
        title="Especificaciones"
        hint="Rellena solo lo que figure en la documentación del vehículo. Lo vacío no se muestra."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FieldWrap
            id={id("powerCv")}
            label="Potencia (CV)"
            error={err("powerCv")}
          >
            <Input
              id={id("powerCv")}
              inputMode="numeric"
              value={f.powerCv}
              onChange={(e) => set("powerCv", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap
            id={id("displacementCc")}
            label="Cilindrada (cc)"
            error={err("displacementCc")}
          >
            <Input
              id={id("displacementCc")}
              inputMode="numeric"
              value={f.displacementCc}
              onChange={(e) => set("displacementCc", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap id={id("envLabel")} label="Etiqueta ambiental">
            <Select
              id={id("envLabel")}
              value={f.envLabel}
              options={ENV_LABELS}
              labels={envLabelText}
              onChange={(v) => set("envLabel", v)}
              empty="—"
            />
          </FieldWrap>
          <FieldWrap id={id("doors")} label="Puertas" error={err("doors")}>
            <Input
              id={id("doors")}
              inputMode="numeric"
              value={f.doors}
              onChange={(e) => set("doors", e.target.value)}
              maxLength={1}
            />
          </FieldWrap>
          <FieldWrap id={id("seats")} label="Plazas" error={err("seats")}>
            <Input
              id={id("seats")}
              inputMode="numeric"
              value={f.seats}
              onChange={(e) => set("seats", e.target.value)}
              maxLength={1}
            />
          </FieldWrap>
          <FieldWrap id={id("color")} label="Color">
            <Input
              id={id("color")}
              value={f.color ?? ""}
              onChange={(e) => set("color", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap id={id("drivetrain")} label="Tracción">
            <Select
              id={id("drivetrain")}
              value={f.drivetrain}
              options={DRIVETRAINS}
              labels={drivetrainLabel}
              onChange={(v) => set("drivetrain", v)}
              empty="—"
            />
          </FieldWrap>
          <FieldWrap
            id={id("consumption")}
            label="Consumo homologado"
            hint="Tal cual figura, p. ej. «5,4 l/100 km (WLTP)»."
            className="sm:col-span-2"
          >
            <Input
              id={id("consumption")}
              value={f.consumption ?? ""}
              onChange={(e) => set("consumption", e.target.value)}
            />
          </FieldWrap>
        </div>
      </Section>

      <Section title="Descripción y equipamiento">
        <div className="grid gap-4">
          <FieldWrap
            id={id("description")}
            label="Descripción"
            hint="Solo datos reales del vehículo."
            error={err("description")}
          >
            <textarea
              id={id("description")}
              rows={6}
              className={`${inputCls} h-auto py-3`}
              value={f.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap
            id={id("equipment")}
            label="Equipamiento"
            hint="Un elemento por línea. Ej.: Navegador, Cámara trasera, Asientos calefactados…"
            error={err("equipment")}
          >
            <textarea
              id={id("equipment")}
              rows={6}
              className={`${inputCls} h-auto py-3`}
              value={f.equipment}
              onChange={(e) => set("equipment", e.target.value)}
            />
          </FieldWrap>
          <FieldWrap
            id={id("history")}
            label="Historial y mantenimiento"
            hint="Solo si está documentado (libro de revisiones, ITV, etc.)."
            error={err("history")}
          >
            <textarea
              id={id("history")}
              rows={3}
              className={`${inputCls} h-auto py-3`}
              value={f.history ?? ""}
              onChange={(e) => set("history", e.target.value)}
            />
          </FieldWrap>
        </div>
      </Section>

      <Section title="Vídeo" hint="Opcional. Un vídeo real del vehículo.">
        <VideoUploader
          vehicleKey={vehicleKey}
          video={f.video}
          directUpload={directVideoUpload}
          onChange={(v) => set("video", v)}
        />
      </Section>

      <Section title="Estado">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrap
            id={id("status")}
            label="Disponibilidad"
            hint="Vendido: la ficha sigue visible como «Vendido» pero sale del stock y de Google."
          >
            <Select
              id={id("status")}
              value={f.status}
              options={STATUSES}
              labels={statusLabel}
              onChange={(v) => v && set("status", v)}
            />
          </FieldWrap>
          <div className="flex items-center gap-3 pt-7">
            <input
              id={id("featured")}
              type="checkbox"
              className="size-5 accent-[var(--color-red)]"
              checked={f.featured}
              onChange={(e) => set("featured", e.target.checked)}
            />
            <label htmlFor={id("featured")} className="text-sm">
              Destacar en la portada
            </label>
          </div>
        </div>
      </Section>

      {/* Barra de acciones fija */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p
            className="mr-auto min-w-0 text-xs"
            role="status"
            aria-live="polite"
          >
            {message ? (
              <span
                className={message.type === "ok" ? "text-paper" : "text-red-hi"}
              >
                {message.text}
              </span>
            ) : (
              <span className="text-mute">
                {isPublished ? "Publicado" : "Borrador"}
                {dirty ? " · cambios sin guardar" : ""}
              </span>
            )}
          </p>
          {vehicle && (
            <Link
              href={`/admin/vehiculos/${vehicle.id}/vista-previa`}
              target="_blank"
              className={btn.ghost}
            >
              Vista previa
            </Link>
          )}
          {isPublished ? (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => save("borrador")}
                className={btn.ghost}
              >
                Despublicar
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => save("publicado")}
                className={btn.primary}
              >
                {pending ? "Guardando…" : "Guardar cambios"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => save("borrador")}
                className={btn.ghost}
              >
                {pending ? "Guardando…" : "Guardar borrador"}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => save("publicado")}
                className={btn.primary}
              >
                Publicar
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
