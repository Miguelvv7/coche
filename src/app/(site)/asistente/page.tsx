import type { Metadata } from "next";
import { Assistant } from "@/components/vehicles/assistant";
import { getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";
import { isInStock } from "@/lib/vehicles/types";

export const metadata: Metadata = {
  title: "¿Qué coche me conviene? Asistente en 4 preguntas",
  description:
    "Dinos para qué quieres el coche y tu presupuesto, y te enseñamos cuáles de los que tenemos en Peñaflor (Sevilla) encajan contigo y por qué.",
  alternates: { canonical: "/asistente" },
};

export default async function AssistantPage() {
  const vehicles = (await getPublicVehicles())
    .filter(isInStock)
    .map((v) => toLite(v));
  return (
    <div className="container-x min-h-[80svh] pb-16 pt-24 sm:pt-36">
      <Assistant vehicles={vehicles} />
    </div>
  );
}
