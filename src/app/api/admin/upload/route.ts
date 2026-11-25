import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { storage } from "@/lib/data";
import { rateLimit } from "@/lib/auth/rate-limit";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/session";
import { sniff } from "@/lib/media/sniff";

/**
 * Subida de fotos y vídeos del panel.
 *  - Requiere sesión de administrador y petición del mismo origen.
 *  - Valida el tipo real por firma binaria y el tamaño.
 *  - Las fotos se reprocesan con sharp: orientación correcta, máx. 2400 px, WebP,
 *    y se ELIMINAN los metadatos EXIF (incluida la ubicación GPS del móvil).
 *  - Vídeo con Supabase: se devuelve una URL firmada para subir directamente
 *    desde el navegador (evita límites de tamaño del servidor).
 */
const MAX_IMAGE = 25 * 1024 * 1024;
const MAX_VIDEO_SERVER = 200 * 1024 * 1024;

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const json = (body: unknown, status = 200) => Response.json(body, { status });

const signedSchema = z.object({
  mode: z.literal("signed-video"),
  vehicleKey: z.string().regex(/^[a-z0-9-]{1,64}$/),
  ext: z.enum(["mp4", "mov", "webm"]),
});

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return json({ error: "Origen no permitido" }, 403);
    const admin = await requireAdmin();
    const rl = rateLimit(`upload:${admin}`, 120, 10 * 60_000);
    if (!rl.ok)
      return json(
        { error: "Demasiadas subidas seguidas. Espera unos minutos." },
        429,
      );

    const st = storage();

    // Vídeo grande → URL firmada (solo con almacenamiento externo)
    if (req.headers.get("content-type")?.includes("application/json")) {
      const parsed = signedSchema.safeParse(await req.json());
      if (!parsed.success) return json({ error: "Solicitud no válida" }, 400);
      if (!st.createSignedUpload)
        return json(
          { error: "Subida directa no disponible con el almacenamiento local" },
          400,
        );
      const path = `${parsed.data.vehicleKey}/video-${randomUUID()}.${parsed.data.ext}`;
      return json(await st.createSignedUpload(path));
    }

    const form = await req.formData();
    const file = form.get("file");
    const vehicleKey = String(form.get("vehicleKey") ?? "");
    if (!(file instanceof File))
      return json({ error: "No se ha recibido ningún archivo" }, 400);
    if (!/^[a-z0-9-]{1,64}$/.test(vehicleKey))
      return json({ error: "Identificador no válido" }, 400);
    if (file.size > MAX_VIDEO_SERVER)
      return json({ error: "Archivo demasiado grande" }, 413);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniff(bytes);
    if (!type)
      return json(
        { error: "Formato no admitido. Usa JPG, PNG, WebP, HEIC o MP4." },
        415,
      );

    if (type.kind === "image") {
      if (file.size > MAX_IMAGE)
        return json({ error: "La foto supera 25 MB" }, 413);
      let out: { data: Buffer; info: { width: number; height: number } };
      try {
        out = await sharp(bytes, {
          failOn: "error",
          limitInputPixels: 80_000_000,
        })
          .rotate()
          .resize({
            width: 2400,
            height: 2400,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 84 })
          .toBuffer({ resolveWithObject: true });
      } catch {
        return json(
          {
            error:
              type.ext === "heic"
                ? "No se pudo procesar la foto HEIC. Expórtala como JPG e inténtalo de nuevo."
                : "Imagen dañada o no válida",
          },
          415,
        );
      }
      const id = randomUUID();
      const saved = await st.put(
        `${vehicleKey}/${id}.webp`,
        new Uint8Array(out.data),
        "image/webp",
      );
      return json({
        kind: "image",
        id,
        ...saved,
        width: out.info.width,
        height: out.info.height,
      });
    }

    // Vídeo por el servidor (almacenamiento local)
    const id = randomUUID();
    const mime =
      type.ext === "webm"
        ? "video/webm"
        : type.ext === "mov"
          ? "video/quicktime"
          : "video/mp4";
    const saved = await st.put(
      `${vehicleKey}/video-${id}.${type.ext}`,
      bytes,
      mime,
    );
    return json({ kind: "video", id, ...saved });
  } catch (e) {
    if (e instanceof UnauthorizedError)
      return json({ error: "Sesión caducada. Vuelve a iniciar sesión." }, 401);
    console.error("[upload]", e);
    return json({ error: "Error al subir el archivo" }, 500);
  }
}
