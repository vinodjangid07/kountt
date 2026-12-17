const windowMap = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 6,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (windowMap.get(key) ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    windowMap.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  windowMap.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}
