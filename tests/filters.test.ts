import { describe, expect, it } from "vitest";
import {
  applyFilters,
  facetOptions,
  filtersToParams,
  parseFilters,
} from "@/lib/vehicles/filters";
import type { Vehicle } from "@/lib/vehicles/types";

// Datos de PRUEBA únicamente (nunca se publican): sirven para verificar la lógica de filtros.
const base: Vehicle = {
  id: "00000000-0000-4000-8000-000000000000",
  slug: "x",
  make: "Marca",
  model: "Modelo",
  version: null,
  reference: null,
  category: "ocasion",
  status: "disponible",
  visibility: "publicado",
  featured: false,
  price: 10000,
  previousPrice: null,
  year: 2018,
  km: 80000,
  fuel: "diesel",
  transmission: "manual",
  powerCv: null,
  displacementCc: null,
  envLabel: null,
  doors: null,
  seats: null,
  color: null,
  drivetrain: null,
  consumption: null,
  equipment: [],
  history: null,
  description: null,
  images: [],
  video: null,
  publishedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};
const v = (o: Partial<Vehicle>): Vehicle => ({ ...base, ...o });

const list = [
  v({
    id: "a",
    make: "Audi",
    model: "Q5",
    price: 30000,
    year: 2021,
    km: 40000,
    fuel: "diesel",
    transmission: "automatico",
    category: "seminuevo",
    publishedAt: "2026-03-01T00:00:00Z",
  }),
  v({
    id: "b",
    make: "Dacia",
    model: "Duster",
    price: 12000,
    year: 2019,
    km: 90000,
    fuel: "gasolina",
    publishedAt: "2026-02-01T00:00:00Z",
  }),
  v({
    id: "c",
    make: "Nissan",
    model: "Qashqai",
    price: null,
    year: 2020,
    km: 60000,
    publishedAt: "2026-04-01T00:00:00Z",
  }),
  v({
    id: "d",
    make: "Audi",
    model: "A3",
    price: 18000,
    year: 2017,
    km: 120000,
    status: "vendido",
  }),
  v({
    id: "e",
    make: "Volvo",
    model: "XC60",
    price: 25000,
    year: 2022,
    km: 500,
    category: "km0",
    status: "reservado",
  }),
];

describe("filtros del catálogo", () => {
  it("por defecto oculta los vendidos", () => {
    const r = applyFilters(list, { sort: "recientes" });
    expect(r.map((x) => x.id)).not.toContain("d");
    expect(r).toHaveLength(4);
  });
  it("filtra por estado vendido explícitamente", () => {
    expect(
      applyFilters(list, { sort: "recientes", status: "vendido" }).map(
        (x) => x.id,
      ),
    ).toEqual(["d"]);
  });
  it("marca insensible a mayúsculas", () => {
    expect(
      applyFilters(list, { sort: "recientes", make: "audi" }).map((x) => x.id),
    ).toEqual(["a"]);
  });
  it("precio máximo excluye 'consultar precio'", () => {
    const r = applyFilters(list, { sort: "recientes", priceMax: 26000 });
    expect(r.map((x) => x.id).sort()).toEqual(["b", "e"]);
  });
  it("km, año, combustible, cambio y categoría", () => {
    expect(
      applyFilters(list, { sort: "recientes", kmMax: 50000 })
        .map((x) => x.id)
        .sort(),
    ).toEqual(["a", "e"]);
    expect(
      applyFilters(list, { sort: "recientes", yearMin: 2021 })
        .map((x) => x.id)
        .sort(),
    ).toEqual(["a", "e"]);
    expect(
      applyFilters(list, { sort: "recientes", fuel: "gasolina" }).map(
        (x) => x.id,
      ),
    ).toEqual(["b"]);
    expect(
      applyFilters(list, { sort: "recientes", transmission: "automatico" }).map(
        (x) => x.id,
      ),
    ).toEqual(["a"]);
    expect(
      applyFilters(list, { sort: "recientes", category: "km0" }).map(
        (x) => x.id,
      ),
    ).toEqual(["e"]);
  });
  it("ordenaciones", () => {
    expect(applyFilters(list, { sort: "precio-asc" }).map((x) => x.id)).toEqual(
      ["b", "e", "a", "c"],
    );
    expect(
      applyFilters(list, { sort: "precio-desc" }).map((x) => x.id),
    ).toEqual(["a", "e", "b", "c"]);
    expect(applyFilters(list, { sort: "km-asc" })[0].id).toBe("e");
    expect(applyFilters(list, { sort: "anio-desc" })[0].id).toBe("e");
    expect(applyFilters(list, { sort: "recientes" })[0].id).toBe("c");
  });
  it("URL ida y vuelta, e ignora valores no válidos", () => {
    const f = parseFilters(
      new URLSearchParams(
        "marca=Audi&precioMax=20000&combustible=diesel&orden=km-asc",
      ),
    );
    expect(f).toMatchObject({
      make: "Audi",
      priceMax: 20000,
      fuel: "diesel",
      sort: "km-asc",
    });
    expect(parseFilters(filtersToParams(f))).toEqual(f);
    const bad = parseFilters(
      new URLSearchParams("combustible=plutonio&precioMax=-5&orden=raro"),
    );
    expect(bad.fuel).toBeUndefined();
    expect(bad.priceMax).toBeUndefined();
    expect(bad.sort).toBe("recientes");
  });
  it("las opciones de filtro salen solo de datos reales", () => {
    const f = facetOptions(list);
    expect(f.makes).toEqual(["Audi", "Dacia", "Nissan", "Volvo"]);
    expect(f.modelsByMake.Audi).toEqual(["A3", "Q5"]);
    expect(f.fuels).toEqual(["gasolina", "diesel"]);
    expect(f.priceRange).toEqual([12000, 30000]);
  });
});

describe("filtros Desde/Hasta", () => {
  const l2 = [
    v({ id: "p1", year: 2018, km: 20000, powerCv: 150, seats: 5 }),
    v({ id: "p2", year: 2021, km: 90000, powerCv: 300, seats: 4 }),
    v({ id: "p3", year: 2023, km: 5000, powerCv: null, seats: null }),
  ];
  it("año hasta, km desde, potencia y plazas", () => {
    expect(
      applyFilters(l2, { sort: "recientes", yearMax: 2021 })
        .map((x) => x.id)
        .sort(),
    ).toEqual(["p1", "p2"]);
    expect(
      applyFilters(l2, { sort: "recientes", kmMin: 10000 })
        .map((x) => x.id)
        .sort(),
    ).toEqual(["p1", "p2"]);
    expect(
      applyFilters(l2, { sort: "recientes", powerMin: 200 }).map((x) => x.id),
    ).toEqual(["p2"]);
    expect(
      applyFilters(l2, { sort: "recientes", powerMax: 200 }).map((x) => x.id),
    ).toEqual(["p1"]);
    expect(
      applyFilters(l2, { sort: "recientes", seats: 4 }).map((x) => x.id),
    ).toEqual(["p2"]);
  });
  it("URL ida y vuelta con los nuevos campos", () => {
    const f = parseFilters(
      new URLSearchParams(
        "anioMax=2021&kmMin=1000&cvMin=100&cvMax=400&plazas=5",
      ),
    );
    expect(f).toMatchObject({
      yearMax: 2021,
      kmMin: 1000,
      powerMin: 100,
      powerMax: 400,
      seats: 5,
    });
    expect(parseFilters(filtersToParams(f))).toEqual(f);
  });
});

describe("búsqueda libre", () => {
  const list = [
    v({ id: "a", make: "Audi", model: "RS 6 Avant", fuel: "gasolina", year: 2021 }),
    v({ id: "b", make: "Nissan", model: "Qashqai", fuel: "diesel", year: 2019 }),
  ];
  const ids = (q: string) =>
    applyFilters(list, { q, sort: "recientes" }).map((x) => x.id);

  it("busca por marca y modelo sin importar mayúsculas", () => {
    expect(ids("audi")).toEqual(["a"]);
    expect(ids("QASHQAI")).toEqual(["b"]);
  });
  it("ignora tildes y exige todas las palabras", () => {
    expect(ids("diésel")).toEqual(["b"]);
    expect(ids("audi 2021")).toEqual(["a"]);
    expect(ids("audi diesel")).toEqual([]);
  });
  it("se guarda en la URL como q", () => {
    expect(parseFilters(new URLSearchParams("q=rs%206")).q).toBe("rs 6");
    expect(filtersToParams({ q: "rs 6", sort: "recientes" }).get("q")).toBe("rs 6");
  });
});
