import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { PrintButton } from "@/components/admin/print-button";
import { btn } from "@/components/admin/ui";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { Logo } from "@/components/ui/logo";
import { site } from "@/config/site";
import { requireAdminPage } from "@/lib/auth/session";
import { repo } from "@/lib/data";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  envLabelText,
  fuelLabel,
  transmissionLabel,
  vehicleName,
} from "@/lib/vehicles/types";

export const metadata: Metadata = { title: "Cartel para la luna" };

/** Cartel A4 para poner en el coche: precio, datos y un QR que abre su ficha. */
async function Poster({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const v = await repo().getById(id);
  if (!v) notFound();
  const qr = await QRCode.toString(`${site.url}/vehiculos/${v.slug}`, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
  });
  const facts: [string, string | null][] = [
    ["Año", String(v.year)],
    ["Kilómetros", formatKm(v.km)],
    ["Combustible", fuelLabel[v.fuel]],
    ["Cambio", transmissionLabel[v.transmission]],
    ["Potencia", v.powerCv ? `${v.powerCv} CV` : null],
    ["Etiqueta", v.envLabel ? envLabelText[v.envLabel] : null],
  ];
  return (
    <main className="mx-auto max-w-4xl px-4 py-6 print:m-0 print:max-w-none print:p-0">
      <style>{`@page{size:A4 portrait;margin:0}@media print{html,body{background:#fff!important}}`}</style>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin" className={btn.small}>
          ← Volver
        </Link>
        <PrintButton />
      </div>
      {v.visibility !== "publicado" && (
        <p
          role="alert"
          className="mb-4 border border-red/60 p-3 text-sm print:hidden"
        >
          Este coche no está publicado: el QR no funcionará hasta que lo
          publiques.
        </p>
      )}
      <div className="flex aspect-[210/297] w-full flex-col bg-white text-black [container-type:inline-size] [print-color-adjust:exact] print:w-[210mm]">
        <div className="flex items-center justify-between bg-black px-[6cqw] py-[3cqw]">
          <Logo size={72} />
          <p className="text-[2.6cqw] font-medium text-white">
            {site.address.locality}, {site.address.region}
          </p>
        </div>
        <div className="flex flex-1 flex-col px-[6cqw] pb-[5cqw] pt-[5cqw]">
          <h1 className="display text-[17cqw] !leading-[0.84]">
            {vehicleName(v)}
          </h1>
          {v.version && (
            <p className="mt-[2cqw] text-[3.2cqw] text-black/70">{v.version}</p>
          )}
          <p className="display mt-[4cqw] text-[21cqw] !leading-[0.9] text-red">
            {formatPrice(v.price)}
          </p>
          <dl className="mt-[4cqw] grid grid-cols-3 border-l border-t border-black/20">
            {facts
              .filter((f) => f[1])
              .map(([k, val]) => (
                <div
                  key={k}
                  className="border-b border-r border-black/20 p-[2cqw]"
                >
                  <dt className="text-[2.2cqw] text-black/60">{k}</dt>
                  <dd className="text-[3.4cqw] font-bold">{val}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-auto flex items-end gap-[4cqw]">
            <div
              className="w-[27cqw] shrink-0 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
              // SVG generado por nosotros a partir de la URL de la ficha
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <div>
              <p className="display text-[8cqw]">Escanéame</p>
              <p className="mt-[1.5cqw] text-[2.9cqw] leading-snug text-black/75">
                Todas las fotos, el equipamiento y el precio al día. A cualquier
                hora.
              </p>
              <p className="mt-[2cqw] text-[4cqw] font-bold">
                {site.phone.display}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Page(
  props: PageProps<"/admin/vehiculos/[id]/cartel">,
) {
  return (
    <>
      <Suspense
        fallback={<div className="p-8 text-sm text-mute">Cargando…</div>}
      >
        <Poster params={props.params} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
