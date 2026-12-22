"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { Calendar, WhatsApp } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";

const SLOTS = ["mañana", "tarde"] as const;
type Day = { key: string; weekday: string; day: string; long: string };

/** Próximos días sin domingos, en hora de España. Se calcula al abrir, nunca en el servidor. */
function nextDays(count = 8): Day[] {
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es-ES", {
      timeZone: "Europe/Madrid",
      ...o,
    }).format(d);
  const out: Day[] = [];
  for (let i = 0; out.length < count; i++) {
    const d = new Date(Date.now() + i * 86_400_000);
    if (fmt(d, { weekday: "short" }).startsWith("dom")) continue;
    out.push({
      key: fmt(d, { dateStyle: "short" }),
      weekday: i === 0 ? "hoy" : fmt(d, { weekday: "short" }),
      day: fmt(d, { day: "numeric" }),
      long: fmt(d, { weekday: "long", day: "numeric", month: "long" }),
    });
  }
  return out;
}

const chip =
  "rounded-lg border border-white/15 bg-ink transition active:scale-95 hover:border-white/40 aria-pressed:border-red-hi aria-pressed:bg-red aria-pressed:text-white";

/** Propone día y franja para ver el coche en persona. Abre WhatsApp con el mensaje; no guarda datos. */
export function VisitPlanner({
  car = null,
  className,
  label = "Ir a verlo",
}: {
  car?: string | null;
  className: string;
  label?: string;
}) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [day, setDay] = useState<Day | null>(null);
  const [slot, setSlot] = useState<(typeof SLOTS)[number] | null>(null);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setDays(nextDays())}
      >
        <Calendar /> {label}
      </button>
      <Sheet
        open={days !== null}
        onClose={() => setDays(null)}
        title="¿Cuándo te viene bien?"
        footer={
          day && slot ? (
            <a
              href={whatsappUrl(whatsappMessages.visit(day.long, slot, car))}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center justify-center gap-3 rounded-lg bg-red font-semibold text-white"
            >
              <WhatsApp className="size-5" /> Proponer la visita
            </a>
          ) : (
            <p className="flex min-h-14 items-center justify-center text-center text-sm text-metal">
              Elige un día y una franja para continuar.
            </p>
          )
        }
      >
        {car && (
          <p className="mb-5 text-sm text-metal">
            Para ver el <strong className="text-paper">{car}</strong> en{" "}
            {site.address.locality}.
          </p>
        )}
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">Día</legend>
          <div className="grid grid-cols-4 gap-2">
            {days?.map((d) => (
              <button
                key={d.key}
                type="button"
                aria-pressed={day?.key === d.key}
                aria-label={d.long}
                onClick={() => setDay(d)}
                className={`${chip} flex min-h-16 flex-col items-center justify-center`}
              >
                <span className="text-xs">{d.weekday}</span>
                <span className="text-xl font-bold leading-tight">{d.day}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="mb-2.5 text-sm font-semibold">Franja</legend>
          <div className="grid grid-cols-2 gap-2">
            {SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={slot === s}
                onClick={() => setSlot(s)}
                className={`${chip} min-h-12 text-sm font-semibold`}
              >
                Por la {s}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-5 text-sm leading-relaxed text-metal">
          Te confirmamos la hora por WhatsApp. La visita no te compromete a
          nada.
        </p>
      </Sheet>
    </>
  );
}
