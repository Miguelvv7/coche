/**
 * Limitador en memoria (por instancia). Suficiente para un único servidor.
 * En serverless con varias instancias, complementar con el firewall/WAF de la plataforma
 * o un almacén compartido (p. ej. Upstash Redis).
 */
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
  now = Date.now(),
) {
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }
  entry.count++;
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }
  return entry.count > max
    ? { ok: false, retryAfterMs: entry.reset - now }
    : { ok: true, retryAfterMs: 0 };
}

export function resetRateLimit(key: string) {
  hits.delete(key);
}
