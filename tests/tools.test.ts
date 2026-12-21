import { describe, expect, it } from "vitest";
import { demoVehicles } from "@/lib/demo/vehicles";
import { compareRows } from "@/lib/vehicles/compare";
import { monthlyFuelCost, parseLitres } from "@/lib/vehicles/consumption";
import { describeFilters } from "@/lib/vehicles/filters";
import { makesOf, typeSlug, TYPE_PAGES } from "@/lib/vehicles/landings";
import { toLite } from "@/lib/vehicles/lite";
import { describeAnswers, matchVehicles } from "@/lib/vehicles/match";
import { CATEGORIES, type Vehicle } from "@/lib/vehicles/types";
import { whatsappMessages } from "@/lib/whatsapp";

const by = (model: string) => demoVehicles.find((v) => v.model === model)!;

describe("consumo", () => {
  it("lee litros con coma o punto y descarta lo que no son litros", () => {
    expect(parseLitres("8,3 l/100 km (ciclo mixto)")).toBe(8.3);
    expect(parseLitres("5.4 L / 100 km")).toBe(5.4);
    expect(parseLitres("16 kWh/100 km")).toBeNull();
    expect(parseLitres(null)).toBeNull();
  });
  it("calcula el gasto mensual", () => {
    expect(monthlyFuelCost(8, 1000, 1.5)).toBe(120);
  });
});

describe("asistente", () => {
  it("el presupuesto es un límite estricto y excluye vendidos y sin precio", () => {
    const noPrice: Vehicle = { ...by("Qashqai"), id: "x", price: null };
    const res = matchVehicles([...demoVehicles, noPrice], { budget: 45000 });
    expect(res.length).toBeGreaterThan(0);
    for (const m of res) {
      expect(m.vehicle.price).not.toBeNull();
      expect(m.vehicle.price!).toBeLessThanOrEqual(45000);
      expect(m.vehicle.status).not.toBe("vendido");
    }
  });
  it("ordena por criterios cumplidos y explica el motivo con datos del coche", () => {
    const [first] = matchVehicles(demoVehicles, {
      use: "familia",
      budget: 30000,
      transmission: "manual",
      energy: "electrificado",
    });
    expect(first.vehicle.model).toBe("Qashqai");
    expect(first.met).toHaveLength(4);
    expect(first.met[0]).toBe("5 plazas y 5 puertas");
  });
  it("no recomienda un coche que solo encaja por precio", () => {
    const res = matchVehicles([by("Mustang")], {
      use: "familia",
      budget: 50000,
      transmission: "automatico",
      energy: "electrificado",
    });
    expect(res).toHaveLength(0);
  });
  it("si todo da igual, devuelve el stock", () => {
    expect(
      matchVehicles(demoVehicles, { use: null, budget: null }).length,
    ).toBe(5);
    expect(describeAnswers({ use: null, budget: null })).toBe("");
  });
});

describe("comparador", () => {
  const rows = compareRows([by("M4"), by("RS 6 Avant")]);
  const row = (l: string) => rows.find((r) => r.label === l)!;
  it("marca el mejor dato según el sentido de cada fila", () => {
    expect(row("Precio").best).toEqual([0]); // más barato
    expect(row("Potencia").best).toEqual([1]); // más CV
    expect(row("Año").best).toEqual([1]); // más nuevo
    expect(row("Consumo").best).toEqual([0]); // gasta menos
  });
  it("no marca nada si empatan o falta el dato", () => {
    expect(compareRows([by("M4"), by("M4")])[0].best).toEqual([]);
    const sinPrecio = { ...by("RS 6 Avant"), price: null };
    expect(compareRows([by("M4"), sinPrecio])[0].best).toEqual([]);
  });
});

describe("avisos y listas por WhatsApp", () => {
  it("resume los filtros en una frase", () => {
    expect(
      describeFilters({
        make: "Audi",
        priceMax: 20000,
        fuel: "diesel",
        sort: "recientes",
      }),
    ).toBe("Audi, hasta 20.000 €, diésel");
    expect(describeFilters({ sort: "precio-asc" })).toBe("");
  });
  it("la propuesta de visita incluye coche, día y franja", () => {
    const m = whatsappMessages.visit("jueves, 24 de diciembre", "tarde", "BMW M4");
    expect(m).toContain("el jueves, 24 de diciembre por la tarde");
    expect(m).toContain("para ver el BMW M4");
  });
});

describe("páginas por tipo y marca", () => {
  it("cada categoría tiene su página", () => {
    for (const c of CATEGORIES)
      expect(TYPE_PAGES[typeSlug(c)].category).toBe(c);
  });
  it("agrupa marcas sin repetir", () => {
    expect(makesOf(demoVehicles).map((m) => m.slug)).toEqual([
      "audi",
      "bmw",
      "ford",
      "nissan",
      "porsche",
    ]);
  });
});

it("la versión ligera no lleva textos largos ni toda la galería", () => {
  const l = toLite(by("M4"));
  expect(l.images).toHaveLength(1);
  expect(l.description).toBeNull();
  expect(l.equipment).toEqual([]);
});
