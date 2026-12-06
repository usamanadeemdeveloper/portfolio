import { NextRequest } from "next/server";
import { buildModerationResultHtml } from "@/app/lib/testimonials/emailTemplate";
import { moderateTestimonial } from "@/app/lib/testimonials/moderateTestimonial";
import { getRequestOrigin } from "@/app/lib/testimonials/origin";

export const dynamic = "force-dynamic";

function htmlResponse(html: string, status = 200) {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const token = request.nextUrl.searchParams.get("token");

  try {
    const result = await moderateTestimonial(token);
    return htmlResponse(
      buildModerationResultHtml({
        title: result.title,
        message: result.message,
        variant: result.variant,
        portfolioUrl: origin,
      }),
      result.status
    );
  } catch (error) {
    console.error("Moderation error:", error);
    return htmlResponse(
      buildModerationResultHtml({
        title: "Moderation Failed",
        message:
          "Something went wrong while updating Sanity. Please check your environment variables or Sanity Studio.",
        variant: "error",
        portfolioUrl: origin,
      }),
      500
    );
  }
}
