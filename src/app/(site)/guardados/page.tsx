import type { Metadata } from "next";
import { SavedList } from "@/components/vehicles/saved-list";
import { getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";

export const metadata: Metadata = {
  title: "Coches guardados",
  alternates: { canonical: "/guardados" },
  // Contenido personal de cada navegador: no aporta nada en Google
  robots: { index: false, follow: true },
};

export default async function SavedPage() {
  const vehicles = (await getPublicVehicles()).map((v) => toLite(v));
  return (
    <div className="container-x min-h-[80svh] pb-16 pt-24 sm:pt-36">
      <SavedList vehicles={vehicles} />
    </div>
  );
}
