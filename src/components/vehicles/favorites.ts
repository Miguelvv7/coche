"use client";

import { useSyncExternalStore } from "react";

/** Favoritos guardados solo en este navegador (comodidad del visitante, sin cuentas ni datos personales). */
const KEY = "jcl-favoritos";
const EVENT = "jcl-favoritos-change";

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

let cache: string[] = [];
let cacheRaw: string | null = "__init__";
function snapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cache = read();
  }
  return cache;
}

const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useFavorites() {
  const favs = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const toggle = (id: string) => {
    const next = favs.includes(id)
      ? favs.filter((x) => x !== id)
      : [...favs, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* almacenamiento no disponible */
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return { favs, toggle, has: (id: string) => favs.includes(id) };
}
