export const RESERVED_OWNER_EMAILS = [
  "usamanadeemdeveloper@gmail.com",
] as const;

export function isReservedOwnerEmail(
  candidate: string | null | undefined,
  ...extraOwnerEmails: Array<string | null | undefined>
): boolean {
  const normalized = candidate?.trim().toLowerCase();
  if (!normalized) return false;

  const blocked = new Set<string>(
    [...RESERVED_OWNER_EMAILS, ...extraOwnerEmails]
      .filter((e): e is string => Boolean(e && e.trim()))
      .map((e) => e.trim().toLowerCase())
  );

  return blocked.has(normalized);
}
