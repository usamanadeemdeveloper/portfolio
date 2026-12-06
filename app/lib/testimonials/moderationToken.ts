import crypto from "node:crypto";

export type ModerationAction = "approve" | "reject";

type TokenPayload = {
  id: string;
  action: ModerationAction;
  exp: number;
};

function getSigningSecret(): string {
  const secret =
    process.env.TESTIMONIAL_MODERATE_SECRET ||
    process.env.SANITY_API_WRITE_TOKEN;
  if (!secret) {
    throw new Error(
      "Missing TESTIMONIAL_MODERATE_SECRET or SANITY_API_WRITE_TOKEN."
    );
  }
  return secret;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function createModerationToken(
  id: string,
  action: ModerationAction,
  ttlMs = 14 * 24 * 60 * 60 * 1000
): string {
  const payload: TokenPayload = {
    id,
    action,
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyModerationToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as TokenPayload;
    if (
      typeof parsed?.id !== "string" ||
      (parsed.action !== "approve" && parsed.action !== "reject") ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (Date.now() > parsed.exp) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
