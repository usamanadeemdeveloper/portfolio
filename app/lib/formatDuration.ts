/** 194.7 -> "3:14", the same way video players show it */
export function formatDuration(seconds?: number | null): string | null {
  if (!seconds || seconds < 1) return null;
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
