import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { site } from "@/config/site";
import { readLocalUpload } from "@/lib/data/local";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  fuelLabel,
  statusLabel,
  transmissionLabel,
  vehicleName,
  type Vehicle,
} from "@/lib/vehicles/types";

/**
 * Imágenes con la foto, el nombre y el precio del coche:
 *  - "enlace" (1200×630): la que enseña WhatsApp o Facebook al pegar el enlace de la ficha.
 *  - "historia" (1080×1920): para subir a historias de Instagram o estados de WhatsApp.
 */
export type ShareFormat = "enlace" | "historia";
const SIZE: Record<ShareFormat, [number, number]> = {
  enlace: [1200, 630],
  historia: [1080, 1920],
};

const asset = (p: string) =>
  readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), p));

/** Lee la portada solo de nuestros propios orígenes (evita que una URL ajena acabe en un fetch). */
async function loadPhoto(url: string): Promise<Buffer | null> {
  if (/^\/demo\/[a-z0-9-]+\.webp$/.test(url)) return asset(`public${url}`);
  if (url.startsWith("/media/"))
    return readLocalUpload(url.slice("/media/".length));
  const storage = process.env.SUPABASE_URL?.replace(/\/$/, "");
  if (storage && url.startsWith(`${storage}/storage/v1/object/public/`)) {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  }
  return null;
}

function Overlay({ v, format }: { v: Vehicle; format: ShareFormat }) {
  const story = format === "historia";
  const [width, height] = SIZE[format];
  const k = story ? 1.75 : 1;
  const facts = [
    String(v.year),
    formatKm(v.km),
    fuelLabel[v.fuel],
    transmissionLabel[v.transmission],
  ].join("  ·  ");
  const badge = v.demo
    ? "Ejemplo"
    : v.status !== "disponible"
      ? statusLabel[v.status]
      : null;
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        color: "#fff",
        padding: story ? "0 72px 250px" : "0 56px 48px",
        backgroundImage:
          "linear-gradient(to top, rgba(0,0,0,.95), rgba(0,0,0,.6) 34%, rgba(0,0,0,0) 68%)",
      }}
    >
      {badge && (
        <div style={{ display: "flex" }}>
          <div
            style={{
              background: "#c91f2c",
              fontSize: 28 * k,
              padding: `${6 * k}px ${16 * k}px`,
              borderRadius: 8,
            }}
          >
            {badge}
          </div>
        </div>
      )}
      <div
        style={{
          fontFamily: "Display",
          textTransform: "uppercase",
          fontSize: story ? 190 : 122,
          lineHeight: 0.88,
          marginTop: 14 * k,
        }}
      >
        {vehicleName(v)}
      </div>
      <div style={{ fontSize: story ? 40 : 30, marginTop: 14 * k, opacity: 0.85 }}>
        {facts}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: 12 * k,
        }}
      >
        <div
          style={{
            fontFamily: "Display",
            fontSize: story ? 150 : 88,
            lineHeight: 1,
            color: "#ff4b59",
          }}
        >
          {formatPrice(v.price)}
        </div>
        {!story && (
          <div style={{ fontSize: 26, opacity: 0.85 }}>
            {`${site.address.locality}, ${site.address.region}`}
          </div>
        )}
      </div>
      {story && (
        <div style={{ fontSize: 42, marginTop: 40, opacity: 0.9 }}>
          {`${site.address.locality} (${site.address.region})  ·  ${site.phone.display}`}
        </div>
      )}
    </div>
  );
}

/** Foto de fondo. En vertical, una foto apaisada va casi entera sobre una copia desenfocada. */
async function background(
  photo: Buffer | null,
  width: number,
  height: number,
  story: boolean,
): Promise<Buffer> {
  if (!photo)
    return sharp({
      create: { width, height, channels: 3, background: "#121212" },
    })
      .png()
      .toBuffer();
  const meta = await sharp(photo).metadata();
  if (!story || meta.height >= meta.width)
    return sharp(photo).resize(width, height, { fit: "cover" }).toBuffer();
  const top = 400;
  const [backdrop, front] = await Promise.all([
    sharp(photo)
      .resize(width / 4, height / 4, { fit: "cover" })
      .blur(12)
      .modulate({ brightness: 0.55 })
      .resize(width, height)
      .toBuffer(),
    sharp(photo)
      .resize(width, 900, { fit: "cover" })
      .ensureAlpha()
      // Funde los bordes de arriba y abajo con el fondo
      .composite([
        {
          input: Buffer.from(
            `<svg width="${width}" height="900"><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-opacity="0"/><stop offset=".14"/><stop offset=".86"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
          ),
          blend: "dest-in",
        },
      ])
      .png()
      .toBuffer(),
  ]);
  return sharp(backdrop)
    .composite([{ input: front, top, left: 0 }])
    .toBuffer();
}

export async function renderShareImage(
  v: Vehicle,
  format: ShareFormat,
): Promise<Buffer> {
  const [width, height] = SIZE[format];
  const story = format === "historia";
  const [photo, logo, font] = await Promise.all([
    v.images[0] ? loadPhoto(v.images[0].url) : null,
    asset("public/brand/jcl-logo.png"),
    asset("src/assets/SofiaSansExtraCondensed-ExtraBoldItalic.ttf"),
  ]);
  const overlay = new ImageResponse(<Overlay v={v} format={format} />, {
    width,
    height,
    fonts: [
      {
        name: "Display",
        data: Uint8Array.from(font).buffer,
        weight: 800,
        style: "normal",
      },
    ],
  });
  const base = await background(photo, width, height, story);
  return (
    sharp(base)
      .composite([
        { input: Buffer.from(await overlay.arrayBuffer()) },
        {
          input: await sharp(logo)
            .resize({ width: story ? 420 : 210 })
            .toBuffer(),
          top: story ? 150 : 32,
          left: story ? 330 : 48,
        },
      ])
      // WhatsApp descarta miniaturas pesadas: JPEG y calidad contenida
      .jpeg({ quality: story ? 88 : 76, mozjpeg: true })
      .toBuffer()
  );
}
