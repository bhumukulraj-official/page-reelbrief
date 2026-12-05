const REDACTED_KEYS = new Set([
  'password',
  'passwordhash',
  'secret',
  'token',
  'session',
  'content',
  'productname',
  'offer',
  'audience',
  'cta',
  'body',
]);

export function redactObject(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(redactObject);

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      out[k] = redactObject(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function logInfo(event: string, meta: Record<string, unknown> = {}) {
  const payload = {
    level: 'info',
    timestamp: new Date().toISOString(),
    event,
    ...(redactObject(meta) as Record<string, unknown>),
  };
  console.log(JSON.stringify(payload));
}

export function logError(event: string, meta: Record<string, unknown> = {}) {
  const payload = {
    level: 'error',
    timestamp: new Date().toISOString(),
    event,
    ...(redactObject(meta) as Record<string, unknown>),
  };
  console.error(JSON.stringify(payload));
}
