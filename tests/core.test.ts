import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signToken, verifyToken } from "@/lib/auth/token";
import { sniff } from "@/lib/media/sniff";
import { slugify, vehicleSlug } from "@/lib/vehicles/format";
import { vehicleInputSchema } from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";

describe("WhatsApp", () => {
  it("usa el número oficial y codifica el mensaje", () => {
    const url = whatsappUrl(
      whatsappMessages.vehicle("Audi Q5 2.0 TDI", "R-12"),
    );
    expect(url.startsWith("https://wa.me/34641733858?text=")).toBe(true);
    const text = decodeURIComponent(url.split("?text=")[1]);
    expect(text).toContain(
      "He visto el Audi Q5 2.0 TDI en vuestra web de JCL Automoción",
    );
    expect(text).toContain("(Ref. R-12)");
    expect(url).not.toContain(" ");
  });
  it("mensaje general sin parámetros", () => {
    expect(whatsappUrl()).toBe("https://wa.me/34641733858");
  });
});

describe("slugs", () => {
  it("normaliza acentos y símbolos", () => {
    expect(slugify("Citroën C4 1.5 BlueHDi  Feel Pack")).toBe(
      "citroen-c4-1-5-bluehdi-feel-pack",
    );
  });
  it("añade sufijo único del id", () => {
    expect(
      vehicleSlug({
        make: "Audi",
        model: "Q5",
        version: null,
        id: "ab12cd34-0000-4000-8000-000000000000",
      }),
    ).toBe("audi-q5-ab12cd");
  });
});

describe("autenticación", () => {
  it("hash scrypt verifica y rechaza", async () => {
    const h = await hashPassword("una-contraseña-larga");
    expect(await verifyPassword("una-contraseña-larga", h)).toBe(true);
    expect(await verifyPassword("otra", h)).toBe(false);
    expect(await verifyPassword("x", "basura")).toBe(false);
  });
  it("token firmado: válido, manipulado y caducado", () => {
    const secret = "s".repeat(40);
    const now = Math.floor(Date.now() / 1000);
    const t = signToken({ sub: "a@b.es", iat: now, exp: now + 60 }, secret);
    expect(verifyToken(t, secret)?.sub).toBe("a@b.es");
    const [body, sig] = t.split(".");
    const forged = Buffer.from(
      JSON.stringify({ sub: "x@y.es", iat: now, exp: now + 60 }),
    ).toString("base64url");
    expect(verifyToken(`${forged}.${sig}`, secret)).toBeNull();
    expect(verifyToken(`${body}.${sig}`, "otro".repeat(10))).toBeNull();
    const old = signToken(
      { sub: "a@b.es", iat: now - 100, exp: now - 10 },
      secret,
    );
    expect(verifyToken(old, secret)).toBeNull();
  });
});

describe("detección de archivos", () => {
  it("reconoce firmas reales y rechaza otras", () => {
    expect(
      sniff(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))
        ?.ext,
    ).toBe("jpg");
    const mp4 = new Uint8Array([0, 0, 0, 0x18, ...Buffer.from("ftypisom")]);
    expect(sniff(mp4)).toEqual({ kind: "video", ext: "mp4" });
    expect(
      sniff(new Uint8Array(Buffer.from("<html><script>alert(1)</script>"))),
    ).toBeNull();
  });
});

describe("validación de vehículos", () => {
  const valid = {
    make: "Audi",
    model: "Q5",
    category: "ocasion",
    status: "disponible",
    visibility: "borrador",
    year: 2020,
    km: 50000,
    fuel: "diesel",
    transmission: "manual",
  };
  it("acepta un borrador mínimo", () => {
    expect(vehicleInputSchema.safeParse(valid).success).toBe(true);
  });
  it("no permite publicar sin fotos", () => {
    const r = vehicleInputSchema.safeParse({
      ...valid,
      visibility: "publicado",
    });
    expect(r.success).toBe(false);
  });
  it("avisa de Km 0 con muchos km y rechaza valores fuera de rango", () => {
    expect(
      vehicleInputSchema.safeParse({ ...valid, category: "km0", km: 30000 })
        .success,
    ).toBe(false);
    expect(vehicleInputSchema.safeParse({ ...valid, year: 1800 }).success).toBe(
      false,
    );
    expect(vehicleInputSchema.safeParse({ ...valid, km: -1 }).success).toBe(
      false,
    );
  });
});
