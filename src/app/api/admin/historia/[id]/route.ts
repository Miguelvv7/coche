import { getAdmin } from "@/lib/auth/session";
import { repo } from "@/lib/data";
import { renderShareImage } from "@/lib/media/share-image";

/** Imagen vertical del coche para historias de Instagram y estados de WhatsApp. Solo para el panel. */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/admin/historia/[id]">,
) {
  if (!(await getAdmin())) return new Response("No autorizado", { status: 401 });
  const { id } = await ctx.params;
  const v = /^[0-9a-f-]{36}$/i.test(id) ? await repo().getById(id) : null;
  if (!v) return new Response("Not found", { status: 404 });
  const img = await renderShareImage(v, "historia");
  return new Response(new Uint8Array(img), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `attachment; filename="${v.slug}-historia.jpg"`,
      "Cache-Control": "private, no-store",
    },
  });
}
