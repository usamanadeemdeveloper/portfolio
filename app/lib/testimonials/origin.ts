import type { NextRequest } from "next/server";

export function getRequestOrigin(request: NextRequest): string {
  if (request.nextUrl?.origin && request.nextUrl.origin !== "null") {
    return request.nextUrl.origin;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
}
