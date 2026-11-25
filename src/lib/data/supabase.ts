import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { vehicleSlug } from "@/lib/vehicles/format";
import type { Vehicle, VehicleInput } from "@/lib/vehicles/types";
import type { MediaStorage, VehicleRepository } from "./repository";

/**
 * Driver Supabase (PostgreSQL + Storage). Recomendado en producción.
 * Usa la service-role key SOLO en servidor: nunca se envía al navegador
 * (el módulo importa "server-only" y la variable no lleva prefijo NEXT_PUBLIC_).
 * El esquema y las políticas están en /supabase/schema.sql.
 */
let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
const BUCKET = process.env.SUPABASE_BUCKET ?? "vehicles";
const TABLE = "vehicles";

type Row = Record<string, unknown>;

function toRow(v: Vehicle): Row {
  return {
    id: v.id,
    slug: v.slug,
    make: v.make,
    model: v.model,
    version: v.version,
    reference: v.reference,
    category: v.category,
    status: v.status,
    visibility: v.visibility,
    featured: v.featured,
    price: v.price,
    previous_price: v.previousPrice,
    year: v.year,
    km: v.km,
    fuel: v.fuel,
    transmission: v.transmission,
    power_cv: v.powerCv,
    displacement_cc: v.displacementCc,
    env_label: v.envLabel,
    doors: v.doors,
    seats: v.seats,
    color: v.color,
    drivetrain: v.drivetrain,
    consumption: v.consumption,
    equipment: v.equipment,
    history: v.history,
    description: v.description,
    images: v.images,
    video: v.video,
    published_at: v.publishedAt,
    created_at: v.createdAt,
    updated_at: v.updatedAt,
  };
}

function fromRow(r: Row): Vehicle {
  return {
    id: r.id as string,
    slug: r.slug as string,
    make: r.make as string,
    model: r.model as string,
    version: (r.version as string | null) ?? null,
    reference: (r.reference as string | null) ?? null,
    category: r.category as Vehicle["category"],
    status: r.status as Vehicle["status"],
    visibility: r.visibility as Vehicle["visibility"],
    featured: Boolean(r.featured),
    price: (r.price as number | null) ?? null,
    previousPrice: (r.previous_price as number | null) ?? null,
    year: r.year as number,
    km: r.km as number,
    fuel: r.fuel as Vehicle["fuel"],
    transmission: r.transmission as Vehicle["transmission"],
    powerCv: (r.power_cv as number | null) ?? null,
    displacementCc: (r.displacement_cc as number | null) ?? null,
    envLabel: (r.env_label as Vehicle["envLabel"]) ?? null,
    doors: (r.doors as number | null) ?? null,
    seats: (r.seats as number | null) ?? null,
    color: (r.color as string | null) ?? null,
    drivetrain: (r.drivetrain as Vehicle["drivetrain"]) ?? null,
    consumption: (r.consumption as string | null) ?? null,
    equipment: (r.equipment as string[]) ?? [],
    history: (r.history as string | null) ?? null,
    description: (r.description as string | null) ?? null,
    images: (r.images as Vehicle["images"]) ?? [],
    video: (r.video as Vehicle["video"]) ?? null,
    publishedAt: (r.published_at as string | null) ?? null,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

export const supabaseRepository: VehicleRepository = {
  async listAll() {
    const rows = check(
      await db()
        .from(TABLE)
        .select("*")
        .order("created_at", { ascending: false }),
    );
    return (rows ?? []).map(fromRow);
  },
  async getById(id) {
    const row = check(
      await db().from(TABLE).select("*").eq("id", id).maybeSingle(),
    );
    return row ? fromRow(row) : null;
  },
  async getBySlug(slug) {
    const row = check(
      await db().from(TABLE).select("*").eq("slug", slug).maybeSingle(),
    );
    return row ? fromRow(row) : null;
  },
  async create(input: VehicleInput) {
    const now = new Date().toISOString();
    const id = randomUUID();
    const v: Vehicle = {
      ...input,
      id,
      slug: vehicleSlug({ ...input, id }),
      createdAt: now,
      updatedAt: now,
    };
    const row = check(
      await db().from(TABLE).insert(toRow(v)).select("*").single(),
    );
    return fromRow(row);
  },
  async update(id, input) {
    const prev = await this.getById(id);
    if (!prev) throw new Error("Vehículo no encontrado");
    const next: Vehicle = {
      ...prev,
      ...input,
      id,
      slug: prev.publishedAt ? prev.slug : vehicleSlug({ ...input, id }),
      updatedAt: new Date().toISOString(),
    };
    const row = check(
      await db()
        .from(TABLE)
        .update(toRow(next))
        .eq("id", id)
        .select("*")
        .single(),
    );
    return fromRow(row);
  },
  async delete(id) {
    check(await db().from(TABLE).delete().eq("id", id));
  },
};

export const supabaseStorage: MediaStorage = {
  async put(path, data, contentType) {
    check(
      await db().storage.from(BUCKET).upload(path, data, {
        contentType,
        upsert: false,
        cacheControl: "31536000",
      }),
    );
    const { data: pub } = db().storage.from(BUCKET).getPublicUrl(path);
    return { path, url: pub.publicUrl };
  },
  async remove(paths) {
    if (paths.length) check(await db().storage.from(BUCKET).remove(paths));
  },
  async createSignedUpload(path) {
    const data = check(
      await db().storage.from(BUCKET).createSignedUploadUrl(path),
    );
    if (!data) throw new Error("Supabase: no se pudo crear la URL de subida");
    const { data: pub } = db().storage.from(BUCKET).getPublicUrl(path);
    return { uploadUrl: data.signedUrl, path, url: pub.publicUrl };
  },
};
