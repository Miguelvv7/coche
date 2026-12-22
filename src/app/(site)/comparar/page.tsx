import type { Metadata } from "next";
import { Comparator } from "@/components/vehicles/comparator";
import { getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";
import { isInStock } from "@/lib/vehicles/types";

export const metadata: Metadata = {
  title: "Comparar coches",
  description:
    "Compara hasta tres coches de JCL Automoción lado a lado: precio, año, kilómetros, potencia, consumo y etiqueta ambiental.",
  alternates: { canonical: "/comparar" },
  robots: { index: false, follow: true },
};

export default async function ComparePage() {
  const vehicles = (await getPublicVehicles())
    .filter(isInStock)
    .map((v) => toLite(v));
  return (
    <div className="container-x min-h-[80svh] pb-16 pt-24 sm:pt-36">
      <h1 className="display text-[clamp(3.8rem,13vw,6.5rem)]">Comparar coches</h1>
      <Comparator vehicles={vehicles} />
    </div>
  );
}
