"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/vehicles/format";
import { ArrowRight } from "@/components/ui/icons";

const START = -120; // grados desde arriba
const SWEEP = 240;
const R = 132;

// Redondeado para que servidor y navegador generen exactamente el mismo SVG
const r2 = (n: number) => Math.round(n * 100) / 100;
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(160 + r * Math.cos(a)), r2(160 + r * Math.sin(a))] as const;
};
const arc = (from: number, to: number, r: number) => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  return `M${x1} ${y1}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

/**
 * Presupuesto en forma de cuentarrevoluciones (como el del logotipo): al subir la aguja,
 * cambia en directo cuántos coches entran. Lleva al catálogo ya filtrado.
 */
export function BudgetGauge({ prices, max }: { prices: number[]; max: number }) {
  const step = max > 40000 ? 1000 : 500;
  const [value, setValue] = useState(() => {
    // Empieza en un precio con coches: que lo primero que se lea no sea «no hay ninguno»
    const sorted = [...prices].sort((a, b) => a - b);
    const middle = sorted[Math.floor((sorted.length - 1) / 2)] ?? max * 0.6;
    return Math.min(max, Math.ceil(middle / step) * step);
  });
  const count = prices.filter((p) => p <= value).length;
  const frac = value / max;
  const angle = START + SWEEP * frac;
  const majors = 8;

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 320 - 160;
    const y = ((e.clientY - b.top) / b.height) * 268 - 160;
    if (Math.hypot(x, y) < 60) return;
    const deg = (Math.atan2(x, -y) * 180) / Math.PI;
    const f = Math.min(1, Math.max(0, (deg - START) / SWEEP));
    setValue(Math.max(step, Math.round((f * max) / step) * step));
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <svg
        viewBox="0 0 320 268"
        className="w-full cursor-pointer select-none"
        aria-hidden="true"
        onPointerDown={pick}
      >
        <path
          d={arc(START, START + SWEEP, R)}
          fill="none"
          stroke="rgba(255,255,255,.1)"
          strokeWidth="14"
        />
        <path
          d={arc(START, START + SWEEP, R)}
          fill="none"
          stroke="var(--color-red-hi)"
          strokeWidth="14"
          pathLength={100}
          strokeDasharray={`${r2(frac * 100)} 200`}
          style={{ transition: "stroke-dasharray .35s var(--ease-out-expo)" }}
        />
        {Array.from({ length: majors * 5 + 1 }, (_, i) => {
          const d = START + (SWEEP * i) / (majors * 5);
          const major = i % 5 === 0;
          const [x1, y1] = polar(d, 119);
          const [x2, y2] = polar(d, major ? 104 : 112);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={major ? "#fff" : "rgba(255,255,255,.35)"}
              strokeWidth={major ? 2.5 : 1}
            />
          );
        })}
        {Array.from({ length: majors / 2 + 1 }, (_, i) => {
          const [x, y] = polar(START + (SWEEP * i * 2) / majors, 86);
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="rgba(255,255,255,.75)"
              fontSize="19"
              className="font-display italic"
              fontWeight="700"
            >
              {Math.round((max * i * 2) / majors / 1000)}
            </text>
          );
        })}
        <text
          x="160"
          y="198"
          textAnchor="middle"
          fill="rgba(255,255,255,.75)"
          fontSize="14"
        >
          miles de €
        </text>
        <g
          style={{
            transform: `rotate(${r2(angle)}deg)`,
            transformOrigin: "160px 160px",
            transition: "transform .45s cubic-bezier(.3,1.5,.5,1)",
          }}
        >
          <path d="M156 172 159 42h2l3 130z" fill="var(--color-red-hi)" />
        </g>
        <circle cx="160" cy="160" r="13" fill="#1b1b1b" stroke="#fff" strokeWidth="2" />
        <text
          x="160"
          y="248"
          textAnchor="middle"
          fill="#fff"
          fontSize="44"
          fontWeight="850"
          className="font-display italic"
        >
          {formatPrice(value)}
        </text>
      </svg>

      <label htmlFor="budget" className="sr-only">
        Lo máximo que quieres gastar
      </label>
      <input
        id="budget"
        type="range"
        className="range -mt-2"
        min={step}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formatPrice(value)}
        style={
          { "--fill": `${((value - step) / (max - step)) * 100}%` } as React.CSSProperties
        }
        onChange={(e) => setValue(Number(e.target.value))}
      />
      <Link
        href={
          count > 0 ? `/vehiculos?precioMax=${value}` : "/a-la-carta"
        }
        className="mt-3 flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-red font-semibold text-white transition-colors hover:bg-red-hi"
      >
        <span aria-live="polite">
          {count === 0
            ? "No hay ninguno: te lo buscamos"
            : count === 1
              ? "Ver 1 coche por ese dinero"
              : `Ver ${count} coches por ese dinero`}
        </span>
        <ArrowRight className="size-5" />
      </Link>
    </div>
  );
}
