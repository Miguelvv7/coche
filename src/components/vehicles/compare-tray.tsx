"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Close, Compare } from "@/components/ui/icons";
import { useCompare } from "./saved";

/** Aviso flotante con los coches elegidos para comparar. */
export function CompareTray() {
  const pathname = usePathname();
  const { ids, max, clear } = useCompare();
  // Solo donde se eligen coches: en el resto de páginas estorbaría
  const choosing =
    pathname === "/" ||
    pathname === "/descubrir" ||
    pathname.startsWith("/vehiculos");
  if (ids.length === 0 || !choosing) return null;
  // En Descubrir la parte de abajo la ocupan los datos y los botones del coche
  const position =
    pathname === "/descubrir"
      ? "top-[calc(4.25rem+env(safe-area-inset-top))]"
      : "bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-6";
  return (
    <div
      role="status"
      className={`fixed inset-x-3 z-30 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-paper py-1.5 pl-4 pr-1.5 text-ink shadow-[0_16px_40px_rgba(0,0,0,.6)] ${position}`}
      style={{ animation: "rise .4s var(--ease-out-expo) both" }}
    >
      <Compare className="size-5 shrink-0 text-red" />
      <p className="min-w-0 flex-1 text-sm font-medium leading-tight">
        {ids.length === 1
          ? "1 coche elegido. Añade otro."
          : `${ids.length} de ${max} coches elegidos`}
      </p>
      <Link
        href="/comparar"
        className="inline-flex min-h-11 items-center rounded-lg bg-red px-4 text-sm font-semibold text-white"
      >
        {ids.length === 1 ? "Elegir" : "Comparar"}
      </Link>
      <button
        type="button"
        onClick={clear}
        aria-label="Vaciar el comparador"
        className="inline-flex size-11 items-center justify-center text-ink/60"
      >
        <Close className="size-4" />
      </button>
    </div>
  );
}
