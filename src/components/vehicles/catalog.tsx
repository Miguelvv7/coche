"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  applyFilters,
  countActiveFilters,
  describeFilters,
  DEFAULT_STATUSES,
  facetOptions,
  filtersToParams,
  parseFilters,
  SORT_OPTIONS,
  type Facets,
  type Filters,
  type SortKey,
} from "@/lib/vehicles/filters";
import { formatNumber } from "@/lib/vehicles/format";
import {
  categoryLabel,
  fuelLabel,
  statusLabel,
  transmissionLabel,
  type Vehicle,
} from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import {
  Close,
  Grid,
  Heart,
  Rows,
  Search,
  Sliders,
  WhatsApp,
} from "@/components/ui/icons";
import { Concierge } from "./concierge";
import { useFavorites } from "./saved";
import { VehicleCard } from "./vehicle-card";

/* ───────────── Controles (tema oscuro) ───────────── */

const selectCls =
  "select-chevron h-11 appearance-none rounded-md border border-white/10 bg-ink px-3.5 pr-10 text-[0.9rem] text-paper transition-colors hover:border-white/25 focus:border-red-hi focus:outline-none [&>option]:bg-ink";

const chipCls =
  "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/15 bg-graphite px-4 text-sm font-medium text-paper transition-colors hover:border-white/40 aria-pressed:border-red aria-pressed:bg-red aria-pressed:text-white";

function steps(min: number, max: number, step: number) {
  const out: number[] = [];
  for (
    let v = Math.floor(min / step) * step;
    v <= Math.ceil(max / step) * step;
    v += step
  )
    out.push(v);
  return out;
}

function Select({
  id,
  label,
  value,
  onChange,
  children,
  hideLabel = false,
}: {
  id: string;
  label: string;
  value: string | number | undefined;
  onChange: (v: string) => void;
  children: ReactNode;
  hideLabel?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className={
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-[0.8125rem] font-semibold text-paper/80"
        }
      >
        {label}
      </label>
      <select
        id={id}
        className={`${selectCls} w-full`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
    </div>
  );
}

function Range({
  idPrefix,
  title,
  options,
  format,
  min,
  max,
  onMin,
  onMax,
}: {
  idPrefix: string;
  title: string;
  options: number[];
  format: (n: number) => string;
  min: number | undefined;
  max: number | undefined;
  onMin: (n: number | undefined) => void;
  onMax: (n: number | undefined) => void;
}) {
  const num = (v: string) => (v === "" ? undefined : Number(v));
  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.8125rem] font-semibold text-paper/80">
        {title}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        <Select
          id={`${idPrefix}-min`}
          label={`${title} desde`}
          hideLabel
          value={min}
          onChange={(v) => onMin(num(v))}
        >
          <option value="">Desde</option>
          {options
            .filter((o) => max === undefined || o <= max)
            .map((o) => (
              <option key={o} value={o}>
                {format(o)}
              </option>
            ))}
        </Select>
        <Select
          id={`${idPrefix}-max`}
          label={`${title} hasta`}
          hideLabel
          value={max}
          onChange={(v) => onMax(num(v))}
        >
          <option value="">Hasta</option>
          {options
            .filter((o) => min === undefined || o >= min)
            .map((o) => (
              <option key={o} value={o}>
                {format(o)}
              </option>
            ))}
        </Select>
      </div>
    </fieldset>
  );
}

function FilterFields({
  f,
  facets,
  set,
  idPrefix,
}: {
  f: Filters;
  facets: Facets;
  set: (p: Partial<Filters>) => void;
  idPrefix: string;
}) {
  const id = (s: string) => `${idPrefix}-${s}`;
  const makeKey = f.make
    ? facets.makes.find((m) => m.toLowerCase() === f.make!.toLowerCase())
    : undefined;
  const models = makeKey ? (facets.modelsByMake[makeKey] ?? []) : [];
  const years = facets.yearRange
    ? Array.from(
        { length: facets.yearRange[1] - facets.yearRange[0] + 1 },
        (_, i) => facets.yearRange![0] + i,
      )
    : [];
  const prices = facets.priceRange
    ? steps(
        facets.priceRange[0],
        facets.priceRange[1],
        facets.priceRange[1] > 60000 ? 5000 : 2500,
      )
    : [];
  const kms =
    facets.maxKm != null
      ? [0, 5000, 10000, 25000, 50000, 75000, 100000, 150000, 200000].filter(
          (k) => k <= facets.maxKm! * 1.5 + 5000,
        )
      : [];
  const powers = facets.powerRange
    ? steps(facets.powerRange[0], facets.powerRange[1], 50)
    : [];
  const pick = <T,>(v: string) => (v === "" ? undefined : (v as T));

  return (
    <div className="grid gap-5">
      <div className="grid gap-4">
        {facets.makes.length > 1 && (
          <Select
            id={id("marca")}
            label="Marca"
            value={f.make}
            onChange={(v) => set({ make: v || undefined, model: undefined })}
          >
            <option value="">Todas las marcas</option>
            {facets.makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        )}
        {facets.makes.length > 1 && (
          <Select
            id={id("modelo")}
            label="Modelo"
            value={f.model}
            onChange={(v) => set({ model: v || undefined })}
          >
            <option value="">
              {makeKey ? "Todos los modelos" : "Elige antes la marca"}
            </option>
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        )}
        {facets.fuels.length > 1 && (
          <Select
            id={id("fuel")}
            label="Combustible"
            value={f.fuel}
            onChange={(v) => set({ fuel: pick(v) })}
          >
            <option value="">Cualquiera</option>
            {facets.fuels.map((x) => (
              <option key={x} value={x}>
                {fuelLabel[x]}
              </option>
            ))}
          </Select>
        )}
        {facets.transmissions.length > 1 && (
          <Select
            id={id("cambio")}
            label="Cambio"
            value={f.transmission}
            onChange={(v) => set({ transmission: pick(v) })}
          >
            <option value="">Cualquiera</option>
            {facets.transmissions.map((x) => (
              <option key={x} value={x}>
                {transmissionLabel[x]}
              </option>
            ))}
          </Select>
        )}
        {facets.seats.length > 1 && (
          <Select
            id={id("plazas")}
            label="Plazas"
            value={f.seats}
            onChange={(v) => set({ seats: v === "" ? undefined : Number(v) })}
          >
            <option value="">Cualquiera</option>
            {facets.seats.map((x) => (
              <option key={x} value={x}>
                {x} plazas
              </option>
            ))}
          </Select>
        )}
        {facets.categories.length > 1 && (
          <Select
            id={id("cat")}
            label="Categoría"
            value={f.category}
            onChange={(v) => set({ category: pick(v) })}
          >
            <option value="">Todas</option>
            {facets.categories.map((x) => (
              <option key={x} value={x}>
                {categoryLabel[x]}
              </option>
            ))}
          </Select>
        )}
      </div>

      {years.length > 1 && (
        <Range
          idPrefix={id("anio")}
          title="Año"
          options={years}
          format={String}
          min={f.yearMin}
          max={f.yearMax}
          onMin={(n) => set({ yearMin: n })}
          onMax={(n) => set({ yearMax: n })}
        />
      )}
      {prices.length > 1 && (
        <Range
          idPrefix={id("precio")}
          title="Precio"
          options={prices}
          format={(n) => `${formatNumber(n)} €`}
          min={f.priceMin}
          max={f.priceMax}
          onMin={(n) => set({ priceMin: n })}
          onMax={(n) => set({ priceMax: n })}
        />
      )}
      {kms.length > 1 && (
        <Range
          idPrefix={id("km")}
          title="Kilómetros"
          options={kms}
          format={(n) => `${formatNumber(n)} km`}
          min={f.kmMin}
          max={f.kmMax}
          onMin={(n) => set({ kmMin: n })}
          onMax={(n) => set({ kmMax: n })}
        />
      )}
      {powers.length > 1 && (
        <Range
          idPrefix={id("cv")}
          title="Potencia"
          options={powers}
          format={(n) => `${n} CV`}
          min={f.powerMin}
          max={f.powerMax}
          onMin={(n) => set({ powerMin: n })}
          onMax={(n) => set({ powerMax: n })}
        />
      )}
      {facets.statuses.length > 1 && (
        <Select
          id={id("estado")}
          label="Disponibilidad"
          value={f.status}
          onChange={(v) => set({ status: pick(v) })}
        >
          <option value="">En stock (sin vendidos)</option>
          {facets.statuses.map((x) => (
            <option key={x} value={x}>
              {statusLabel[x]}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}

/* ───────────── Catálogo ───────────── */

export function Catalog({ vehicles }: { vehicles: Vehicle[] }) {
  const searchParams = useSearchParams();
  // La URL es la fuente de verdad: los filtros se pueden compartir y funcionan atrás/adelante.
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [compact, setCompact] = useState(false);
  const { favs } = useFavorites();
  const panelRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  const facets = useMemo(() => facetOptions(vehicles), [vehicles]);
  const filtered = useMemo(
    () => applyFilters(vehicles, filters),
    [vehicles, filters],
  );
  const results = onlyFavs
    ? filtered.filter((v) => favs.includes(v.id))
    : filtered;
  const favCount = favs.filter((id) =>
    vehicles.some((v) => v.id === id),
  ).length;
  const active = countActiveFilters(filters);
  const totalInStock = vehicles.filter((v) =>
    DEFAULT_STATUSES.includes(v.status),
  ).length;

  const update = (next: Filters) => {
    const qs = filtersToParams(next).toString();
    window.history.replaceState(
      null,
      "",
      (qs ? `?${qs}` : window.location.pathname) + window.location.hash,
    );
  };
  const set = (patch: Partial<Filters>) => update({ ...filters, ...patch });
  const reset = () => update({ sort: filters.sort });

  useEffect(() => {
    if (!panelOpen) return;
    const btn = openBtnRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("button, select")?.focus();
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setPanelOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [panelOpen]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(260px,320px)_1fr] lg:gap-10">
      {/* Filtros escritorio */}
      <aside className="hidden lg:block" aria-label="Filtros">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl bg-graphite p-5 ring-1 ring-white/10 [scrollbar-width:thin]">
          <div className="mb-5 flex items-center justify-between">
            <p className="flex items-center gap-2 text-base font-semibold text-white">
              <Sliders className="size-5 text-red-hi" /> Filtros
            </p>
            {active > 0 && (
              <button
                type="button"
                onClick={reset}
                className="text-sm font-medium text-red-hi hover:underline"
              >
                Limpiar ({active})
              </button>
            )}
          </div>
          <FilterFields f={filters} facets={facets} set={set} idPrefix="d" />
          {active > 0 && (
            <button
              type="button"
              onClick={reset}
              className="mt-6 flex min-h-11 w-full items-center justify-center rounded-md bg-red text-sm font-semibold text-white transition-colors hover:bg-red-hi"
            >
              Quitar filtros ({active})
            </button>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* En móvil va después de los coches para no retrasarlos; en escritorio, arriba */}
        <div className="order-last mt-10 lg:order-none lg:mb-8 lg:mt-0">
          <Concierge />
        </div>
        {/* Búsqueda libre */}
        <form
          role="search"
          className="relative mb-4"
          onSubmit={(e) => {
            e.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        >
          <label htmlFor="catalog-q" className="sr-only">
            Buscar coche
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-paper/50" />
          <input
            id="catalog-q"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={80}
            placeholder="Buscar marca, modelo, año, combustible…"
            value={filters.q ?? ""}
            onChange={(e) => set({ q: e.target.value || undefined })}
            className="h-12 w-full rounded-md border border-white/10 bg-graphite pl-12 pr-12 text-base text-paper placeholder:text-paper/45 transition-colors hover:border-white/25 focus:border-red-hi focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => set({ q: undefined })}
              aria-label="Borrar búsqueda"
              className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center text-paper/60 hover:text-white"
            >
              <Close className="size-5" />
            </button>
          )}
        </form>

        {/* Barra de resultados: una sola línea deslizable en móvil, siempre a mano */}
        <div className="sticky top-16 z-20 -mx-4 mb-4 bg-ink/95 lg:static lg:mx-0">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-2.5 lg:flex-wrap lg:px-0">
            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-expanded={panelOpen}
              aria-controls="filters-panel"
              className={`${chipCls} !border-white/25 !text-white lg:hidden`}
            >
              <Sliders /> Filtros{" "}
              {active > 0 && (
                <span className="rounded bg-red px-1.5 text-xs">{active}</span>
              )}
            </button>
            <label htmlFor="sort" className="sr-only">
              Ordenar por
            </label>
            <select
              id="sort"
              className="select-chevron h-11 shrink-0 appearance-none rounded-full border border-white/15 bg-graphite pl-4 pr-9 text-sm font-medium text-paper hover:border-white/40 [&>option]:bg-ink"
              value={filters.sort}
              onChange={(e) => set({ sort: e.target.value as SortKey })}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-pressed={onlyFavs}
              onClick={() => setOnlyFavs((x) => !x)}
              className={chipCls}
            >
              <Heart className="size-4" filled={onlyFavs} />
              Guardados{favCount > 0 && ` (${favCount})`}
            </button>
            {facets.transmissions.length > 1 && (
              <button
                type="button"
                aria-pressed={filters.transmission === "automatico"}
                onClick={() =>
                  set({
                    transmission:
                      filters.transmission === "automatico"
                        ? undefined
                        : "automatico",
                  })
                }
                className={chipCls}
              >
                Automático
              </button>
            )}
            {facets.fuels.length > 1 &&
              facets.fuels.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={filters.fuel === x}
                  onClick={() =>
                    set({ fuel: filters.fuel === x ? undefined : x })
                  }
                  className={chipCls}
                >
                  {fuelLabel[x]}
                </button>
              ))}
          </div>
        </div>
        <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
          <p
            className="text-[0.95rem] text-paper/60"
            role="status"
            aria-live="polite"
          >
            <strong className="text-lg text-white">{results.length}</strong>{" "}
            {results.length === 1 ? "vehículo" : "vehículos"}
            {(active > 0 || onlyFavs) && <> de {totalInStock} en stock</>}
          </p>
          <button
            type="button"
            onClick={() => setCompact((c) => !c)}
            aria-label={compact ? "Ver fotos grandes" : "Ver en cuadrícula"}
            className="inline-flex size-11 items-center justify-center rounded-lg text-paper/80 ring-1 ring-white/15 sm:hidden"
          >
            {compact ? <Rows /> : <Grid />}
          </button>
        </div>

        {results.length > 0 ? (
          <ul
            className={`grid sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 ${compact ? "grid-cols-2 gap-2.5" : "gap-5"}`}
          >
            {results.map((v, i) => (
              <li key={v.id}>
                <VehicleCard v={v} priority={i < 2} compact={compact} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl bg-graphite p-10 text-center ring-1 ring-white/10">
            <p className="display text-5xl text-white">
              {onlyFavs ? "Sin favoritos" : "Sin resultados"}
            </p>
            <p className="mt-3 text-paper/60">
              {onlyFavs
                ? "Pulsa el corazón de un coche para guardarlo aquí."
                : filters.q
                  ? `No tenemos ahora mismo nada que coincida con «${filters.q.trim()}».`
                  : "Ahora mismo no tenemos ninguno así."}
            </p>
            <button
              type="button"
              onClick={() => (onlyFavs ? setOnlyFavs(false) : reset())}
              className="mt-6 inline-flex min-h-12 items-center rounded-md bg-red px-6 text-sm font-semibold text-white hover:bg-red-hi"
            >
              {onlyFavs ? "Ver todos" : "Quitar filtros"}
            </button>
            {!onlyFavs && describeFilters(filters) && (
              <a
                href={whatsappUrl(
                  whatsappMessages.alert(describeFilters(filters)),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-0 mt-3 inline-flex min-h-12 items-center gap-2.5 rounded-md px-6 text-sm font-semibold ring-1 ring-white/25 sm:ml-3"
              >
                <WhatsApp /> Avisadme si entra
              </a>
            )}
          </div>
        )}
      </div>

      {/* Panel de filtros móvil */}
      <div
        id="filters-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Filtros"
        hidden={!panelOpen}
        className="fixed inset-0 z-50 lg:hidden"
      >
        <div
          className="absolute inset-0 bg-black/60"
          onClick={() => setPanelOpen(false)}
          aria-hidden="true"
        />
        <div
          ref={panelRef}
          className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-2xl bg-graphite text-paper ring-1 ring-white/10"
          style={{
            animation: panelOpen
              ? "rise .45s var(--ease-out-expo) both"
              : undefined,
          }}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="flex items-center gap-2 font-semibold">
              <Sliders /> Filtros
            </p>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Cerrar filtros"
              className="inline-flex size-11 items-center justify-center"
            >
              <Close />
            </button>
          </div>
          <div className="overflow-y-auto px-4 py-5">
            <FilterFields f={filters} facets={facets} set={set} idPrefix="m" />
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={reset}
              className="min-h-12 rounded-md border border-white/20 text-sm font-medium"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="min-h-12 rounded-md bg-red text-sm font-semibold text-white"
            >
              Ver {results.length} {results.length === 1 ? "coche" : "coches"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
