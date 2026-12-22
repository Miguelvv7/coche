"use client";

import { useRef, useState } from "react";
import { formatPrice } from "@/lib/vehicles/format";
import {
  describeAnswers,
  ENERGIES,
  energyLabel,
  matchVehicles,
  USES,
  useLabel,
  type Answers,
} from "@/lib/vehicles/match";
import {
  TRANSMISSIONS,
  transmissionLabel,
  type Vehicle,
} from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ArrowLeft, Check, WhatsApp } from "@/components/ui/icons";
import { VehicleCard } from "./vehicle-card";

type Step = {
  key: keyof Answers;
  title: string;
  options: { label: string; value: Answers[keyof Answers] }[];
};

/** Cuatro escalones de presupuesto repartidos según los precios reales del stock. */
function budgetOptions(vehicles: Vehicle[]) {
  const prices = vehicles
    .map((v) => v.price)
    .filter((p): p is number => p != null)
    .sort((a, b) => a - b);
  if (!prices.length) return [10000, 15000, 20000, 30000];
  const step = prices[prices.length - 1] > 40000 ? 5000 : 2500;
  const at = (q: number) =>
    Math.ceil(prices[Math.floor((prices.length - 1) * q)] / step) * step;
  return [...new Set([at(0), at(0.33), at(0.66), at(1)])];
}

export function Assistant({ vehicles }: { vehicles: Vehicle[] }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const steps: Step[] = [
    {
      key: "use",
      title: "¿Para qué lo quieres?",
      options: USES.map((u) => ({ label: useLabel[u], value: u })),
    },
    {
      key: "budget",
      title: "¿Cuánto quieres gastarte?",
      options: budgetOptions(vehicles).map((b) => ({
        label: `Hasta ${formatPrice(b)}`,
        value: b,
      })),
    },
    {
      key: "transmission",
      title: "¿Manual o automático?",
      options: TRANSMISSIONS.map((t) => ({
        label: transmissionLabel[t],
        value: t,
      })),
    },
    {
      key: "energy",
      title: "¿Gasolina, diésel u otro?",
      options: ENERGIES.map((e) => ({ label: energyLabel[e], value: e })),
    },
  ];
  const done = step >= steps.length;
  const go = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
    // El foco pasa a la pregunta nueva para que el lector de pantalla la anuncie
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  if (!done) {
    const s = steps[step];
    const answer = (value: Answers[keyof Answers]) => {
      setAnswers({ ...answers, [s.key]: value });
      go(step + 1);
    };
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            aria-label="Pregunta anterior"
            className="-ml-2 inline-flex size-11 items-center justify-center disabled:opacity-25"
          >
            <ArrowLeft className="size-6" />
          </button>
          <div
            role="progressbar"
            aria-label="Progreso"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={step + 1}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12"
          >
            <div
              className="h-full rounded-full bg-red-hi transition-[width] duration-500 ease-[var(--ease-out-expo)]"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>
          <span className="text-sm text-metal">
            {step + 1} de {steps.length}
          </span>
        </div>
        <h1
          ref={headingRef}
          tabIndex={-1}
          key={s.key}
          className="display mt-8 text-[clamp(3.8rem,15vw,6.5rem)] !leading-[0.85] focus:outline-none"
          style={{ animation: "rise .5s var(--ease-out-expo) both" }}
        >
          {s.title}
        </h1>
        <div className="mt-8 grid gap-2.5" key={`${s.key}-o`}>
          {s.options.map((o, i) => (
            <button
              key={o.label}
              type="button"
              onClick={() => answer(o.value)}
              className="flex min-h-16 items-center justify-between rounded-xl bg-graphite px-5 text-left text-lg font-semibold ring-1 ring-white/10 transition hover:bg-anthracite hover:ring-white/30 active:scale-[.98] active:bg-red"
              style={{
                animation: `rise .5s var(--ease-out-expo) ${0.05 * (i + 1)}s both`,
              }}
            >
              {o.label}
              {answers[s.key] === o.value && (
                <Check className="size-5 text-red-hi" />
              )}
            </button>
          ))}
          <button
            type="button"
            onClick={() => answer(null)}
            className="min-h-14 rounded-xl text-base font-medium text-paper/85 ring-1 ring-white/15 hover:text-white"
          >
            Me da igual
          </button>
        </div>
      </div>
    );
  }

  const matches = matchVehicles(vehicles, answers);
  const wish = describeAnswers(answers);
  return (
    <div>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="display text-[clamp(3.6rem,13vw,6.5rem)] !leading-[0.85] focus:outline-none"
      >
        {matches.length === 0
          ? "Ese te lo buscamos"
          : matches.length === 1
            ? "Este te va bien"
            : `${matches.length} te van bien`}
      </h1>
      <p className="mt-4 max-w-xl leading-relaxed text-metal">
        {matches.length === 0
          ? "Ahora mismo no tenemos ninguno así en la nave. Mándanos lo que has contestado y te decimos cómo encontrarlo."
          : wish
            ? `Según lo que nos has dicho: ${wish}.`
            : "Como todo te da igual, aquí los tienes todos."}
      </p>
      {matches.length > 0 && (
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, 6).map((m, i) => (
            <li key={m.vehicle.id} className="flex flex-col">
              <VehicleCard v={m.vehicle} priority={i === 0} />
              {m.asked > 0 && (
                <div className="mt-3 px-1">
                  <p className="text-sm font-semibold">
                    Cumple {m.met.length} de {m.asked}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm text-metal">
                    {m.met.map((r) => (
                      <li key={r} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-red-hi" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-10 grid gap-3 sm:flex">
        <a
          href={whatsappUrl(
            wish ? whatsappMessages.alert(wish) : whatsappMessages.aLaCarta,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-red px-6 font-semibold text-white hover:bg-red-hi"
        >
          <WhatsApp className="size-5" />
          {matches.length === 0 ? "Que me lo busquen" : "Avisadme si entra otro"}
        </a>
        <button
          type="button"
          onClick={() => {
            setAnswers({});
            go(0);
          }}
          className="min-h-14 rounded-lg px-6 font-semibold ring-1 ring-white/25 hover:bg-white/5"
        >
          Empezar otra vez
        </button>
      </div>
    </div>
  );
}
