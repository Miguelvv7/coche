import { getPublicVehicles } from "@/lib/data";
import { DEFAULT_STATUSES, facetOptions } from "@/lib/vehicles/filters";
import { formatNumber } from "@/lib/vehicles/format";
import { categoryLabel } from "@/lib/vehicles/types";

const sel =
  "select-chevron h-14 w-full appearance-none border-0 bg-transparent px-4 pr-10 text-sm text-paper focus:outline-none focus-visible:bg-white/5 [&>option]:bg-ink";

/**
 * Buscador rápido del hero. Formulario GET normal → /vehiculos?… (funciona sin JavaScript).
 * Solo muestra opciones que existen en el stock.
 */
export async function QuickSearch() {
  const stock = (await getPublicVehicles()).filter((v) =>
    DEFAULT_STATUSES.includes(v.status),
  );
  if (stock.length === 0) return null;
  const f = facetOptions(stock);
  const prices = f.priceRange
    ? [10000, 15000, 20000, 30000, 40000, 60000, 80000].filter(
        (p) => p > f.priceRange![0] && p < f.priceRange![1] * 1.3,
      )
    : [];

  return (
    <form
      action="/vehiculos"
      method="get"
      role="search"
      aria-label="Buscar vehículos"
      className="grid grid-cols-2 border border-white/15 bg-ink/80 backdrop-blur-md sm:grid-cols-[1fr_1fr_1fr_auto] sm:divide-x sm:divide-white/10 sm:bg-ink/55"
    >
      <label className="sr-only" htmlFor="qs-marca">
        Marca
      </label>
      <select id="qs-marca" name="marca" className={sel} defaultValue="">
        <option value="">Marca</option>
        {f.makes.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="qs-cat">
        Tipo
      </label>
      <select
        id="qs-cat"
        name="categoria"
        className={`${sel} border-l border-white/10 sm:border-l-0`}
        defaultValue=""
      >
        <option value="">Tipo</option>
        {f.categories.map((c) => (
          <option key={c} value={c}>
            {categoryLabel[c]}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="qs-precio">
        Precio máximo
      </label>
      <select
        id="qs-precio"
        name="precioMax"
        className={`${sel} border-t border-white/10 sm:border-t-0`}
        defaultValue=""
      >
        <option value="">Precio</option>
        {prices.map((p) => (
          <option key={p} value={p}>
            Hasta {formatNumber(p)} €
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="flex h-14 items-center justify-center bg-red px-4 sm:px-8 text-[0.95rem] font-semibold text-white transition-colors hover:bg-red-hi"
      >
        Ver {stock.length} coches
      </button>
    </form>
  );
}
