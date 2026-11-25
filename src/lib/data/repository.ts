import "server-only";
import type { Vehicle, VehicleInput } from "@/lib/vehicles/types";

export interface VehicleRepository {
  /** Todos los vehículos, incluidos borradores y archivados (solo para el panel). */
  listAll(): Promise<Vehicle[]>;
  getById(id: string): Promise<Vehicle | null>;
  getBySlug(slug: string): Promise<Vehicle | null>;
  create(input: VehicleInput): Promise<Vehicle>;
  update(id: string, input: VehicleInput): Promise<Vehicle>;
  delete(id: string): Promise<void>;
}

export type StoredFile = { url: string; path: string };

export interface MediaStorage {
  /** Sube un archivo ya validado. */
  put(path: string, data: Uint8Array, contentType: string): Promise<StoredFile>;
  remove(paths: string[]): Promise<void>;
  /**
   * Opcional: URL firmada para subir directamente desde el navegador (archivos grandes, p. ej. vídeo).
   * Solo disponible en almacenamiento externo (Supabase Storage).
   */
  createSignedUpload?(
    path: string,
  ): Promise<{ uploadUrl: string } & StoredFile>;
}

export type DataDriver = "local" | "supabase";

export function dataDriver(): DataDriver {
  const d = process.env.DATA_DRIVER ?? "local";
  if (d !== "local" && d !== "supabase")
    throw new Error(`DATA_DRIVER no válido: ${d}`);
  return d;
}
