type RateLimitBucket = { count: number; resetAt: number };

const buckets = new Map<string, RateLimitBucket>();

/**
 * Limitação simples por processo. Em produção distribuída, complementar com
 * Redis/KV para que o limite seja partilhado entre instâncias.
 */
export function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 10000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
  }

  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

/**
 * Identifica o cliente para efeitos de rate limit.
 * A primeira entrada de X-Forwarded-For é enviada pelo próprio cliente e pode
 * ser forjada; usamos o x-real-ip (definido pelo proxy/Vercel) ou, na falta
 * dele, a última entrada, acrescentada pelo proxy mais próximo.
 */
export function getRequestClientKey(request: Request, scope: string) {
  const realIp = request.headers.get('x-real-ip')?.trim();
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').map((part) => part.trim()).filter(Boolean);
  const ip = realIp || forwarded?.[forwarded.length - 1] || 'unknown';
  return `${scope}:${ip}`;
}
