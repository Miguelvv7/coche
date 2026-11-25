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
      <p className="eyebrow">Stock en actualización</p>
      <p className="display mt-4 text-[clamp(1.6rem,4vw,2.25rem)]">
        Estamos subiendo nuestros vehículos.
      </p>
      <p className="mt-4 max-w-lg text-metal">
        El catálogo online se está preparando. Mientras tanto, pregúntanos
        directamente por los coches que tenemos en exposición o cuéntanos qué
        buscas.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={whatsappUrl(whatsappMessages.general)} external>
          Preguntar por el stock
        </ButtonLink>
        <ButtonLink href="/a-la-carta" variant="ghost">
          Buscar a la carta
        </ButtonLink>
      </div>
    </div>
  );
}
