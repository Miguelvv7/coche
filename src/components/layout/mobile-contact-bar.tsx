"use client";

import { usePathname } from "next/navigation";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { Phone, WhatsApp } from "@/components/ui/icons";

/**
 * Botones flotantes de contacto (abajo a la derecha): llamar y WhatsApp.
 * En la ficha de vehículo se ocultan, porque la ficha tiene su propio botón
 * fijo con el mensaje del coche concreto.
 */
export function MobileContactBar() {
  const pathname = usePathname();
  if (/^\/vehiculos\/[^/]+$/.test(pathname)) return null;
  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
      <a
        href={telUrl}
        aria-label="Llamar a JCL Automoción"
        className="inline-flex size-12 items-center justify-center rounded-full bg-paper sm:size-14 text-ink shadow-[0_8px_24px_rgba(0,0,0,.45)] ring-1 ring-black/10 transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <Phone className="size-5 sm:size-6" />
      </a>
      <a
        href={whatsappUrl(whatsappMessages.general)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
        className="inline-flex size-12 items-center justify-center rounded-full bg-red sm:size-14 text-white shadow-[0_8px_24px_rgba(0,0,0,.45)] transition-transform duration-200 hover:scale-105 hover:bg-red-hi active:scale-95"
      >
        <WhatsApp className="size-6 sm:size-7" />
      </a>
    </div>
  );
}
