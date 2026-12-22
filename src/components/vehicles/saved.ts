"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Listas de coches guardadas solo en este navegador (sin cuentas ni datos personales):
 * favoritos, comparador y vistos hace poco.
 */
const EMPTY: string[] = [];

function createIdStore(key: string, max: number) {
  const event = `${key}-change`;
  let raw: string | null = "__init__";
  let ids: string[] = EMPTY;

  const snapshot = () => {
    let next: string | null = null;
    try {
      next = localStorage.getItem(key);
    } catch {
      /* almacenamiento no disponible */
    }
    if (next !== raw) {
      raw = next;
      try {
        const parsed: unknown = next ? JSON.parse(next) : [];
        ids = Array.isArray(parsed)
          ? parsed.filter((x): x is string => typeof x === "string")
          : EMPTY;
      } catch {
        ids = EMPTY;
      }
    }
    return ids;
  };
  const subscribe = (cb: () => void) => {
    window.addEventListener(event, cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener(event, cb);
      window.removeEventListener("storage", cb);
    };
  };
  const set = (next: string[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(next.slice(0, max)));
    } catch {
      /* almacenamiento no disponible */
    }
    window.dispatchEvent(new Event(event));
  };
  return { snapshot, subscribe, set, max };
}

const favorites = createIdStore("jcl-favoritos", 100);
const compare = createIdStore("jcl-comparar", 3);
const recents = createIdStore("jcl-vistos", 8);

function useIds(store: ReturnType<typeof createIdStore>) {
  return useSyncExternalStore(store.subscribe, store.snapshot, () => EMPTY);
}

export function useFavorites() {
  const favs = useIds(favorites);
  return {
    favs,
    has: (id: string) => favs.includes(id),
    toggle: (id: string) =>
      favorites.set(
        favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id],
      ),
  };
}

export function useCompare() {
  const ids = useIds(compare);
  return {
    ids,
    max: compare.max,
    full: ids.length >= compare.max,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      if (ids.includes(id)) compare.set(ids.filter((x) => x !== id));
      else if (ids.length < compare.max) compare.set([...ids, id]);
    },
    replace: (next: string[]) => compare.set(next),
    clear: () => compare.set([]),
  };
}

export function useRecents() {
  const ids = useIds(recents);
  const add = useCallback((id: string) => {
    recents.set([id, ...recents.snapshot().filter((x) => x !== id)]);
  }, []);
  return { ids, add };
}
