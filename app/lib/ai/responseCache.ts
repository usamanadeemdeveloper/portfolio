const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 60;

type CacheEntry = {
  responseText: string;
  expiresAt: number;
};

const responseCache = new Map<string, CacheEntry>();

function normalizeKey(prompt: string): string {
  return prompt.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getCachedSingleTurnResponse(prompt: string): string | null {
  const key = normalizeKey(prompt);
  const hit = responseCache.get(key);
  if (!hit) return null;

  if (Date.now() > hit.expiresAt) {
    responseCache.delete(key);
    return null;
  }

  return hit.responseText;
}

export function setCachedSingleTurnResponse(
  prompt: string,
  responseText: string
): void {
  if (!responseText.trim()) return;
  // Do not cache responses that contain personalized form prefills
  if (
    responseText.includes("prefill_contact_form") ||
    responseText.includes("open_review_form")
  ) {
    return;
  }

  if (responseCache.size >= MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }

  responseCache.set(normalizeKey(prompt), {
    responseText,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}
