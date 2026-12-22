import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";

/**
 * Estado honesto cuando todavía no hay vehículos publicados.
 * Nunca se rellenan huecos con coches de ejemplo.
 */
export function EmptyStock({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl border border-dashed border-white/20 ${compact ? "p-8" : "p-8 sm:p-14"}`}
    >
      <p className="eyebrow">Estamos en ello</p>
      <p className="display mt-4 text-[clamp(1.6rem,4vw,2.25rem)]">
        Estamos subiendo los coches.
      </p>
      <p className="mt-4 max-w-lg text-metal">
        Todavía no están en la web, pero en la nave sí. Pregúntanos qué
        tenemos o dinos qué buscas.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={whatsappUrl(whatsappMessages.general)} external>
          Preguntar por WhatsApp
        </ButtonLink>
        <ButtonLink href="/a-la-carta" variant="ghost">
          Que me lo busquen
        </ButtonLink>
      </div>
    </div>
  );
}
