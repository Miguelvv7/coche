"use client";

import { useEffect } from "react";
import { useRecents } from "./saved";

/** Apunta el coche en «Vistos hace poco» (solo en este navegador). */
export function TrackView({ id }: { id: string }) {
  const { add } = useRecents();
  useEffect(() => add(id), [add, id]);
  return null;
}
