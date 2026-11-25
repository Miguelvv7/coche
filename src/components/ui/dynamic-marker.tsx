import { connection } from "next/server";
import { Suspense } from "react";

async function Connection() {
  await connection();
  return null;
}

/**
 * No renderiza nada: indica a Next.js que la página tiene contenido dinámico intencionado
 * (metadatos que dependen de la URL o de la sesión), sin bloquear el resto del shell estático.
 */
export function DynamicMarker() {
  return (
    <Suspense>
      <Connection />
    </Suspense>
  );
}
