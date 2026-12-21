"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { repo, storage, VEHICLES_TAG } from "@/lib/data";
import { verifyPassword } from "@/lib/auth/password";
import { rateLimit, resetRateLimit } from "@/lib/auth/rate-limit";
import {
  adminConfigured,
  createSession,
  destroySession,
  requireAdmin,
} from "@/lib/auth/session";
import {
  STATUSES,
  VISIBILITIES,
  vehicleInputSchema,
  type Vehicle,
  type VehicleInput,
} from "@/lib/vehicles/types";

/* ───────────── Sesión ───────────── */

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  _prev: LoginState,
  form: FormData,
): Promise<LoginState> {
  if (!adminConfigured())
    return {
      error:
        "El panel no está configurado. Revisa las variables de entorno (README).",
    };
  const h = await headers();
  // El primer valor de X-Forwarded-For lo puede falsificar el cliente: se usa la IP
  // que añade nuestro propio proxy (x-real-ip o el último salto).
  const ip =
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "local";
  const key = `login:${ip}`;
  const rl = rateLimit(key, 5, 15 * 60_000);
  if (!rl.ok) {
    return {
      error: `Demasiados intentos. Prueba de nuevo en ${Math.ceil(rl.retryAfterMs / 60_000)} min.`,
    };
  }
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  const emailOk = email === process.env.ADMIN_EMAIL!.trim().toLowerCase();
  // Siempre se verifica el hash (aunque el email no coincida) para no revelar qué falla por tiempos de respuesta.
  const passOk = await verifyPassword(
    password,
    process.env.ADMIN_PASSWORD_HASH!,
  );
  if (!emailOk || !passOk) return { error: "Email o contraseña incorrectos." };
  resetRateLimit(key);
  await createSession(process.env.ADMIN_EMAIL!);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────── Vehículos ───────────── */

export type SaveResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Solo se aceptan archivos subidos a nuestro propio almacenamiento. */
function isOwnMediaUrl(url: string): boolean {
  if (url.startsWith("/media/")) return true;
  const sb = process.env.SUPABASE_URL;
  return Boolean(
    sb && url.startsWith(`${sb.replace(/\/$/, "")}/storage/v1/object/public/`),
  );
}

function mediaPaths(v: Pick<Vehicle, "images" | "video">): string[] {
  return [
    ...v.images.map((i) => i.path),
    ...(v.video?.path ? [v.video.path] : []),
  ];
}

/** Borra del almacenamiento los archivos que estaban en la versión anterior y ya no están. */
async function cleanupRemovedMedia(prev: Vehicle, next: VehicleInput) {
  const keep = new Set(mediaPaths(next));
  const removed = mediaPaths(prev).filter((p) => !keep.has(p));
  if (removed.length)
    await storage()
      .remove(removed)
      .catch((e) => console.error("[cleanup]", e));
}

export async function saveVehicleAction(
  id: string | null,
  payload: unknown,
): Promise<SaveResult> {
  await requireAdmin();
  const parsed = vehicleInputSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors };
  }
  const input = parsed.data;
  const media = [
    ...input.images.map((i) => ({ url: i.url, path: i.path })),
    ...(input.video ? [input.video] : []),
  ];
  if (
    media.some(
      (m) =>
        !isOwnMediaUrl(m.url) ||
        (m.path && (m.path.includes("..") || m.path.startsWith("/"))),
    )
  ) {
    return {
      ok: false,
      error: "Hay archivos que no proceden del almacenamiento de la web.",
    };
  }
  if (input.visibility === "publicado" && !input.publishedAt)
    input.publishedAt = new Date().toISOString();

  try {
    let saved: Vehicle;
    if (id) {
      const prev = await repo().getById(id);
      if (!prev) return { ok: false, error: "El vehículo ya no existe." };
      saved = await repo().update(id, input);
      await cleanupRemovedMedia(prev, input);
    } else {
      saved = await repo().create(input);
    }
    updateTag(VEHICLES_TAG);
    return { ok: true, id: saved.id, slug: saved.slug };
  } catch (e) {
    console.error("[saveVehicle]", e);
    return { ok: false, error: "No se pudo guardar. Inténtalo de nuevo." };
  }
}

const quickSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES).optional(),
  visibility: z.enum(VISIBILITIES).optional(),
  featured: z.boolean().optional(),
});

/** Cambios rápidos desde el listado: estado, visibilidad, destacado. */
export async function quickUpdateAction(
  input: z.infer<typeof quickSchema>,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const q = quickSchema.safeParse(input);
  if (!q.success) return { ok: false, error: "Datos no válidos" };
  const v = await repo().getById(q.data.id);
  if (!v) return { ok: false, error: "El vehículo ya no existe" };
  const { id: _id, slug: _slug, createdAt: _c, updatedAt: _u, ...rest } = v;
  void _id;
  void _slug;
  void _c;
  void _u;
  const next = vehicleInputSchema.safeParse({
    ...rest,
    ...(q.data.status ? { status: q.data.status } : {}),
    ...(q.data.visibility ? { visibility: q.data.visibility } : {}),
    ...(q.data.featured !== undefined ? { featured: q.data.featured } : {}),
  });
  if (!next.success)
    return {
      ok: false,
      error: next.error.issues[0]?.message ?? "Datos no válidos",
    };
  if (next.data.visibility === "publicado" && !next.data.publishedAt)
    next.data.publishedAt = new Date().toISOString();
  await repo().update(v.id, next.data);
  updateTag(VEHICLES_TAG);
  return { ok: true };
}

export async function deleteVehicleAction(
  id: string,
  confirmation: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success)
    return { ok: false, error: "Id no válido" };
  if (confirmation !== "ELIMINAR")
    return { ok: false, error: "Escribe ELIMINAR para confirmar." };
  const v = await repo().getById(id);
  if (!v) return { ok: false, error: "El vehículo ya no existe" };
  await repo().delete(id);
  await storage()
    .remove(mediaPaths(v))
    .catch((e) => console.error("[delete media]", e));
  updateTag(VEHICLES_TAG);
  return { ok: true };
}
