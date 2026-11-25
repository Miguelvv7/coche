/** Detecta el tipo real del archivo por su firma (magic bytes), sin fiarse de la extensión ni del MIME del cliente. */
export type Sniffed =
  | { kind: "image"; ext: "jpg" | "png" | "webp" | "avif" | "heic" }
  | { kind: "video"; ext: "mp4" | "mov" | "webm" }
  | null;

export function sniff(b: Uint8Array): Sniffed {
  const at = (i: number, ...bytes: number[]) =>
    bytes.every((x, j) => b[i + j] === x);
  const ascii = (i: number, s: string) =>
    at(i, ...[...s].map((c) => c.charCodeAt(0)));
  if (b.length < 12) return null;
  if (at(0, 0xff, 0xd8, 0xff)) return { kind: "image", ext: "jpg" };
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))
    return { kind: "image", ext: "png" };
  if (ascii(0, "RIFF") && ascii(8, "WEBP"))
    return { kind: "image", ext: "webp" };
  if (at(0, 0x1a, 0x45, 0xdf, 0xa3)) return { kind: "video", ext: "webm" };
  if (ascii(4, "ftyp")) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (brand === "avif" || brand === "avis")
      return { kind: "image", ext: "avif" };
    if (["heic", "heix", "hevc", "mif1", "msf1"].includes(brand))
      return { kind: "image", ext: "heic" };
    if (brand === "qt  ") return { kind: "video", ext: "mov" };
    return { kind: "video", ext: "mp4" };
  }
  return null;
}
