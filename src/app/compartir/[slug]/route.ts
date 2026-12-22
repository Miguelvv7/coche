import { cacheLife, cacheTag } from "next/cache";
import { findPublicVehicleBySlug, VEHICLES_TAG } from "@/lib/data";
import { renderShareImage } from "@/lib/media/share-image";

/** Se genera una vez por coche y se renueva cuando cambia algo en el panel. */
async function shareImage(slug: string): Promise<string | null> {
  "use cache";
  cacheTag(VEHICLES_TAG);
  cacheLife("days");
  const res = await findPublicVehicleBySlug(slug);
  if (res.kind !== "found") return null;
  return (await renderShareImage(res.vehicle, "enlace")).toString("base64");
}

export async function GET(
  _req: Request,
  ctx: RouteContext<"/compartir/[slug]">,
) {
  const { slug } = await ctx.params;
  const img = /^[a-z0-9-]{1,120}$/.test(slug) ? await shareImage(slug) : null;
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(img, "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
