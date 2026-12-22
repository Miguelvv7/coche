import { formatPrice } from "./format";
import {
  envLabelText,
  fuelLabel,
  transmissionLabel,
  type Transmission,
  type Vehicle,
} from "./types";

export const USES = ["ciudad", "viajes", "familia", "disfrutar"] as const;
export type Use = (typeof USES)[number];
export const useLabel: Record<Use, string> = {
  ciudad: "Moverme por el pueblo y la ciudad",
  viajes: "Viajar y hacer carretera",
  familia: "Llevar a la familia",
  disfrutar: "Disfrutar conduciendo",
};

export const ENERGIES = ["gasolina", "diesel", "electrificado"] as const;
export type Energy = (typeof ENERGIES)[number];
export const energyLabel: Record<Energy, string> = {
  gasolina: "Gasolina",
  diesel: "Diésel",
  electrificado: "Híbrido o eléctrico",
};

/** Respuestas del asistente. `undefined` = sin contestar; `null` = «me da igual». */
export type Answers = {
  use?: Use | null;
  budget?: number | null;
  transmission?: Transmission | null;
  energy?: Energy | null;
};

const ELECTRIFIED: Vehicle["fuel"][] = [
  "hibrido",
  "hibrido_enchufable",
  "electrico",
];

/** ¿Encaja con el uso? Devuelve el motivo (siempre un dato de la ficha) o null. */
function useReason(v: Vehicle, use: Use): string | null {
  switch (use) {
    case "ciudad":
      if (v.envLabel === "0" || v.envLabel === "ECO")
        return `Etiqueta ${envLabelText[v.envLabel]}`;
      return v.powerCv != null && v.powerCv <= 120
        ? `${v.powerCv} CV, de sobra para el día a día`
        : null;
    case "viajes":
      if (v.fuel === "diesel") return "Diésel, pensado para carretera";
      return v.powerCv != null && v.powerCv >= 150
        ? `${v.powerCv} CV para carretera`
        : null;
    case "familia":
      return (v.seats ?? 0) >= 5 && (v.doors ?? 0) >= 4
        ? `${v.seats} plazas y ${v.doors} puertas`
        : null;
    case "disfrutar":
      return v.powerCv != null && v.powerCv >= 200 ? `${v.powerCv} CV` : null;
  }
}

function energyMatches(v: Vehicle, e: Energy): boolean {
  return e === "electrificado" ? ELECTRIFIED.includes(v.fuel) : v.fuel === e;
}

export type Match = {
  vehicle: Vehicle;
  /** Criterios que cumple, con el dato que lo demuestra. */
  met: string[];
  /** Cuántos criterios ha pedido el visitante. */
  asked: number;
};

/**
 * Ordena el stock según las respuestas. El presupuesto es un límite estricto; el resto suma.
 * No inventa porcentajes de afinidad: dice cuántos criterios cumple y por qué.
 */
export function matchVehicles(vehicles: Vehicle[], a: Answers): Match[] {
  const asked = [a.use, a.budget, a.transmission, a.energy].filter(
    (x) => x != null,
  ).length;
  return vehicles
    .filter((v) => v.status === "disponible" || v.status === "reservado")
    .filter(
      (v) => a.budget == null || (v.price != null && v.price <= a.budget),
    )
    .map((v) => {
      const met: string[] = [];
      if (a.use) {
        const r = useReason(v, a.use);
        if (r) met.push(r);
      }
      if (a.budget != null) met.push(`${formatPrice(v.price)}, en presupuesto`);
      if (a.transmission && v.transmission === a.transmission)
        met.push(`Cambio ${transmissionLabel[v.transmission].toLowerCase()}`);
      if (a.energy && energyMatches(v, a.energy)) met.push(fuelLabel[v.fuel]);
      return { vehicle: v, met, asked };
    })
    // Para decir que «encaja» tiene que cumplir más de la mitad de lo que se ha pedido.
    .filter((m) => asked === 0 || m.met.length * 2 > asked)
    .sort(
      (x, y) =>
        y.met.length - x.met.length ||
        Number(y.vehicle.status === "disponible") -
          Number(x.vehicle.status === "disponible") ||
        (x.vehicle.price ?? Infinity) - (y.vehicle.price ?? Infinity),
    );
}

/** Resume las respuestas en una frase para WhatsApp. */
export function describeAnswers(a: Answers): string {
  return [
    a.use ? `lo quiero para ${useLabel[a.use].toLowerCase()}` : null,
    a.budget != null ? `hasta ${formatPrice(a.budget)}` : null,
    a.transmission
      ? `cambio ${transmissionLabel[a.transmission].toLowerCase()}`
      : null,
    a.energy ? energyLabel[a.energy].toLowerCase() : null,
  ]
    .filter(Boolean)
    .join(", ");
}
