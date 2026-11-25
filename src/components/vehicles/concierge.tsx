"use client";

import { useState } from "react";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";

/**
 * Búsqueda a la carta: el visitante describe el coche que busca y se abre WhatsApp
 * con su petición para que JCL la atienda personalmente. No se envía nada automáticamente.
 */
export function Concierge() {
  const [text, setText] = useState("");
  const send = () => {
    const q = text.trim();
    window.open(
      whatsappUrl(
        q ? `${whatsappMessages.aLaCarta} ${q}` : whatsappMessages.aLaCarta,
      ),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <section
      aria-labelledby="concierge-title"
      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-anthracite to-graphite p-6 text-paper ring-1 ring-white/10 sm:p-7"
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-center lg:gap-10">
        <div>
          <h2
            id="concierge-title"
            className="text-xl font-semibold tracking-tight"
          >
            ¿Buscas un coche concreto?
          </h2>
          <p className="mt-1.5 text-[0.95rem] leading-relaxed text-paper/65">
            Dinos qué necesitas y lo buscamos por ti. Te contestamos por
            WhatsApp.
          </p>
        </div>
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="concierge-input" className="sr-only">
            Describe el coche que buscas
          </label>
          <input
            id="concierge-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={300}
            placeholder="Marca, modelo, presupuesto…"
            className="h-12 min-w-0 flex-1 rounded-md border border-white/15 bg-ink/60 px-4 text-base text-paper placeholder:text-white/40 focus:border-red-hi focus:outline-none"
          />
          <button
            type="submit"
            className="h-12 shrink-0 rounded-md bg-red px-6 text-[0.95rem] font-semibold text-white transition-colors hover:bg-red-hi"
          >
            Enviar consulta
          </button>
        </form>
      </div>
    </section>
  );
}
