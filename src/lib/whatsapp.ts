import { site } from "@/config/site";

/** Mensajes comerciales centralizados. Editar aquí cambia toda la web. */
export const whatsappMessages = {
  general:
    "¡Hola! He visto vuestra web de JCL Automoción y me gustaría recibir más información sobre vuestros vehículos. ¿Podéis ayudarme? ¡Gracias!",
  aLaCarta:
    "¡Hola! Me gustaría que me ayudarais a encontrar un coche a la carta. Os cuento qué vehículo estoy buscando:",
  lavado:
    "¡Hola! He visto en vuestra web que tenéis centro de lavado y me gustaría consultar vuestros servicios y disponibilidad. ¡Gracias!",
  vehicle: (name: string, reference?: string | null) =>
    `¡Hola! He visto el ${name} en vuestra web de JCL Automoción. Me interesa y me gustaría saber si sigue disponible. ¿Podéis darme más información? ¡Gracias!` +
    (reference ? ` (Ref. ${reference})` : ""),
} as const;

/** Construye una URL wa.me con el mensaje correctamente codificado. Nunca envía nada por sí sola. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const telUrl = `tel:${site.phone.e164}`;
