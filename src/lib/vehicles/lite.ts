import type { Vehicle } from "./types";

/**
 * Versión ligera para los componentes de cliente (listados, Descubrir, comparador…):
 * sin textos largos y con pocas fotos, para que un stock grande no pese en el móvil.
 */
export function toLite(v: Vehicle, maxImages = 1): Vehicle {
  return {
    ...v,
    description: null,
    history: null,
    equipment: [],
    video: null,
    images: v.images.slice(0, maxImages),
  };
}
