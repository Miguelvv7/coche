import { site } from "@/config/site";

/** Mensajes comerciales centralizados. Editar aquí cambia toda la web. */
export const whatsappMessages = {
  general:
    "¡Hola! He visto vuestra web de JCL Automoción y me gustaría recibir más información sobre vuestros vehículos. ¿Podéis ayudarme? ¡Gracias!",
  aLaCarta:
    "¡Hola! Me gustaría que me ayudarais a encontrar un coche a la carta. Os cuento qué vehículo estoy buscando:",
  vehicle: (name: string, reference?: string | null) =>
    `¡Hola! He visto el ${name} en vuestra web de JCL Automoción. Me interesa y me gustaría saber si sigue disponible. ¿Podéis darme más información? ¡Gracias!` +
    (reference ? ` (Ref. ${reference})` : ""),
  /** Propuesta de visita: el concesionario confirma la hora. */
  visit: (day: string, slot: string, car?: string | null) =>
    `¡Hola! Me gustaría pasar por JCL Automoción el ${day} por la ${slot}` +
    (car ? ` para ver el ${car}` : "") +
    ". ¿Os viene bien? ¿A qué hora podría ir?",
  /** Lista de coches guardados. */
  shortlist: (lines: string[]) =>
    `¡Hola! Estoy mirando estos coches en vuestra web:\n${lines.map((l) => `• ${l}`).join("\n")}\n¿Siguen disponibles?`,
  /** Aviso cuando entre un coche con estas características. */
  alert: (criteria: string) =>
    `¡Hola! Busco un coche con estas características: ${criteria}. ¿Podéis avisarme si os entra alguno?`,
} as const;

/** Construye una URL wa.me con el mensaje correctamente codificado. Nunca envía nada por sí sola. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const telUrl = `tel:${site.phone.e164}`;
