const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_TRACKED_IPS = 500;

const ipRequests = new Map<string, number[]>();

export function isRateLimited(ip: string): boolean {
  const now = Date.now();

  if (ipRequests.size > MAX_TRACKED_IPS) {
    for (const [key, times] of ipRequests.entries()) {
      const valid = times.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) ipRequests.delete(key);
      else ipRequests.set(key, valid);
    }
  }

  const timestamps = (ipRequests.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequests.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return false;
}
