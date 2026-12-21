import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { signToken, verifyToken } from "./token";

/** Con el prefijo __Host- el navegador exige HTTPS y ningún subdominio puede sobrescribir la cookie. */
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-jcl_admin" : "jcl_admin";
const SESSION_HOURS = 8;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error(
      "SESSION_SECRET no configurado (mínimo 32 caracteres). Ver README → Variables de entorno.",
    );
  }
  return s;
}

export function adminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD_HASH?.startsWith("scrypt$") &&
    (process.env.SESSION_SECRET?.length ?? 0) >= 32,
  );
}

export async function createSession(email: string) {
  const now = Math.floor(Date.now() / 1000);
  const token = signToken(
    { sub: email, iat: now, exp: now + SESSION_HOURS * 3600 },
    secret(),
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function destroySession() {
  (await cookies()).set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

/** Devuelve el email del administrador autenticado o null. */
export async function getAdmin(): Promise<string | null> {
  // Leer la cookie PRIMERO: hace la ruta dinámica (si no, Next.js podría prerenderizarla
  // en el build, cuando las variables de entorno del panel aún no existen).
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!adminConfigured()) return null;
  if (!token) return null;
  // La validación compara con la hora actual: debe ejecutarse siempre en la petición real
  // (nunca en un prerender/prefetch), para que una sesión caducada no se dé por válida.
  await connection();
  const payload = verifyToken(token, secret());
  if (!payload || payload.sub !== process.env.ADMIN_EMAIL) return null;
  return payload.sub;
}

/** Para páginas del panel: redirige al login si no hay sesión. */
export async function requireAdminPage(): Promise<string> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("No autorizado");
  }
}

/** Para Server Actions y Route Handlers: lanza si no hay sesión válida. */
export async function requireAdmin(): Promise<string> {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}
