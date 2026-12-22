"use client";

import { useState } from "react";
import { monthlyFuelCost } from "@/lib/vehicles/consumption";
import { formatNumber } from "@/lib/vehicles/format";

/** Calculadora de gasto en combustible a partir del consumo que figura en la ficha. */
export function FuelCost({ litres }: { litres: number }) {
  const [km, setKm] = useState(1000);
  const [price, setPrice] = useState(1.5);
  const cost = monthlyFuelCost(litres, km, price);
  const pct = (v: number, min: number, max: number) =>
    ({ "--fill": `${((v - min) / (max - min)) * 100}%` }) as React.CSSProperties;

  return (
    <section
      aria-labelledby="gasto"
      className="rounded-xl bg-graphite p-5 ring-1 ring-white/10 sm:p-7"
    >
      <h2 id="gasto" className="display text-[2rem]">
        ¿Cuánto gastaría al mes?
      </h2>
      <p className="mt-4" aria-live="polite">
        <span className="display text-[4rem] text-red-hi">
          {formatNumber(cost)} €
        </span>{" "}
        <span className="text-metal">en combustible</span>
      </p>
      <label className="mt-4 block text-base">
        <span className="flex justify-between">
          Kilómetros al mes <strong>{formatNumber(km)} km</strong>
        </span>
        <input
          type="range"
          className="range"
          min={200}
          max={4000}
          step={100}
          value={km}
          style={pct(km, 200, 4000)}
          onChange={(e) => setKm(Number(e.target.value))}
        />
      </label>
      <label className="mt-1 block text-base">
        <span className="flex justify-between">
          Precio del litro{" "}
          <strong>{price.toFixed(2).replace(".", ",")} €</strong>
        </span>
        <input
          type="range"
          className="range"
          min={0.6}
          max={2.4}
          step={0.01}
          value={price}
          style={pct(price, 0.6, 2.4)}
          onChange={(e) => setPrice(Number(e.target.value))}
        />
      </label>
      <p className="mt-2 text-sm leading-relaxed text-metal">
        Orientativo, con {String(litres).replace(".", ",")} l/100 km de consumo
        homologado. El precio del litro es un ejemplo: ajústalo al de tu
        gasolinera. El gasto real depende de cómo conduzcas.
      </p>
    </section>
  );
}
