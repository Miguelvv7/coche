import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { vehicleSlug } from "@/lib/vehicles/format";
import type { Vehicle, VehicleInput } from "@/lib/vehicles/types";
import type { MediaStorage, VehicleRepository } from "./repository";

/**
 * Driver local: guarda el catálogo en un JSON y las fotos en disco.
 * Pensado para desarrollo y para servidores propios (VPS) con disco persistente.
 * NO usar en plataformas serverless (Vercel, Netlify): su disco no es persistente.
 */
const DATA_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.LOCAL_DATA_DIR ??
    path.join(process.cwd(), "data"),
);
const DB_FILE = path.join(DATA_DIR, "vehicles.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

let queue: Promise<unknown> = Promise.resolve();
/** Serializa escrituras para evitar condiciones de carrera dentro del proceso. */
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function readAll(): Promise<Vehicle[]> {
  try {
    const raw = await readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as { vehicles?: Vehicle[] };
    return Array.isArray(parsed.vehicles) ? parsed.vehicles : [];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

async function writeAll(vehicles: Vehicle[]) {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tmp, JSON.stringify({ vehicles }, null, 2), "utf8");
  await rename(tmp, DB_FILE); // escritura atómica
}

export const localRepository: VehicleRepository = {
  listAll: () => readAll(),
  async getById(id) {
    return (await readAll()).find((v) => v.id === id) ?? null;
  },
  async getBySlug(slug) {
    return (await readAll()).find((v) => v.slug === slug) ?? null;
  },
  create(input: VehicleInput) {
    return withLock(async () => {
      const all = await readAll();
      const now = new Date().toISOString();
      const id = randomUUID();
      const v: Vehicle = {
        ...input,
        id,
        slug: vehicleSlug({ ...input, id }),
        createdAt: now,
        updatedAt: now,
      };
      all.push(v);
      await writeAll(all);
      return v;
    });
  },
  update(id, input) {
    return withLock(async () => {
      const all = await readAll();
      const i = all.findIndex((v) => v.id === id);
      if (i === -1) throw new Error("Vehículo no encontrado");
      const prev = all[i];
      const next: Vehicle = {
        ...prev,
        ...input,
        id,
        // La URL se congela una vez publicada para no romper enlaces ni SEO.
        slug: prev.publishedAt ? prev.slug : vehicleSlug({ ...input, id }),
        updatedAt: new Date().toISOString(),
      };
      all[i] = next;
      await writeAll(all);
      return next;
    });
  },
  delete(id) {
    return withLock(async () => {
      const all = await readAll();
      await writeAll(all.filter((v) => v.id !== id));
    });
  },
};

function safeJoin(rel: string): string {
  const full = path.resolve(UPLOAD_DIR, rel);
  if (!full.startsWith(UPLOAD_DIR + path.sep))
    throw new Error("Ruta no permitida");
  return full;
}

export const localStorage: MediaStorage = {
  async put(rel, data) {
    const full = safeJoin(rel);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
    return { path: rel, url: `/media/${rel}` };
  },
  async remove(paths) {
    await Promise.all(paths.map((p) => rm(safeJoin(p), { force: true })));
  },
};

export async function readLocalUpload(rel: string): Promise<Buffer | null> {
  try {
    return await readFile(safeJoin(rel));
  } catch {
    return null;
  }
}
