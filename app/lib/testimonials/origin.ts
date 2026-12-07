import type { NextRequest } from "next/server";
import { SITE_URL } from "@/app/lib/siteConfig";

export function getRequestOrigin(request: NextRequest): string {
  if (request.nextUrl?.origin && request.nextUrl.origin !== "null") {
    return request.nextUrl.origin;
  }
  if (process.env.URL) {
    return process.env.URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return SITE_URL;
}