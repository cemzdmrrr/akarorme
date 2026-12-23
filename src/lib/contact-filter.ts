function mixedToken(value: string) {
  return /^[a-zA-Z]{12,}$/.test(value)
    && (value.match(/[A-Z]/g)?.length ?? 0) >= 3
    && (value.match(/[a-z]/g)?.length ?? 0) >= 3;
}

export function isAutomated(name: string, message: string, reference: unknown) {
  return Boolean(typeof reference === 'string' && reference.trim())
    || (mixedToken(name) && mixedToken(message));
}

// Best effort per warm server instance.
const attempts = new Map<string, { count: number; expires: number }>();
export function overLimit(key: string, now = Date.now()) {
  for (const [id, entry] of attempts) if (entry.expires <= now) attempts.delete(id);
  const entry = attempts.get(key);
  if (entry) return ++entry.count > 5;
  if (attempts.size >= 3000) attempts.delete(attempts.keys().next().value as string);
  attempts.set(key, {count: 1, expires: now + 60000});
  return false;
}
