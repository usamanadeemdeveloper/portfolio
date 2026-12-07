export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isExternalHttpUrl(raw?: string | null): boolean {
  return Boolean(raw && /^https?:\/\//i.test(raw.trim()));
}
