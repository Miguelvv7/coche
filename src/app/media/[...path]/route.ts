import { readLocalUpload } from "@/lib/data/local";

/**
 * Sirve las fotos/vídeos subidos con el driver local (data/uploads).
 * Con Supabase, los archivos se sirven directamente desde su CDN y esta ruta no se usa.
 */
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export async function GET(
  _req: Request,
  ctx: RouteContext<"/media/[...path]">,
) {
  const { path } = await ctx.params;
  const rel = path.join("/");
  const ext = rel.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES[ext];
  if (!type || rel.includes(".."))
    return new Response("Not found", { status: 404 });
  const data = await readLocalUpload(rel);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
