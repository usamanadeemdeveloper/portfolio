import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/app/lib/ai/rateLimit";
import { getRequestOrigin } from "@/app/lib/testimonials/origin";
import {
  submitTestimonial,
  type SubmitTestimonialInput,
} from "@/app/lib/testimonials/submitTestimonial";

export const dynamic = "force-dynamic";

async function parseSubmissionInput(
  request: NextRequest
): Promise<SubmitTestimonialInput | null> {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData().catch(() => null);
    if (!formData) return null;

    const avatarEntry = formData.get("avatar");
    const projectIds = formData
      .getAll("projectIds")
      .map((v) => String(v || "").trim())
      .filter(Boolean);

    const legacyProjectId = String(formData.get("projectId") || "").trim();
    if (legacyProjectId && !projectIds.includes(legacyProjectId)) {
      projectIds.push(legacyProjectId);
    }

    return {
      name: String(formData.get("name") || ""),
      role: String(formData.get("role") || ""),
      company: String(formData.get("company") || ""),
      email: String(formData.get("email") || ""),
      projectIds,
      quote: String(formData.get("quote") || ""),
      website: String(formData.get("website") || ""),
      avatarFile: avatarEntry instanceof File ? avatarEntry : null,
    };
  }

  const json = (await request.json().catch(() => null)) as
    | (Partial<SubmitTestimonialInput> & { projectId?: string })
    | null;
  if (!json) return null;

  const projectIds = Array.isArray(json.projectIds)
    ? json.projectIds.map((id) => String(id || "").trim()).filter(Boolean)
    : [];
  if (json.projectId?.trim() && !projectIds.includes(json.projectId.trim())) {
    projectIds.push(json.projectId.trim());
  }

  return {
    name: json.name || "",
    role: json.role || "",
    company: json.company,
    email: json.email,
    projectIds,
    quote: json.quote || "",
    website: json.website,
    avatarFile: null,
  };
}

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(`testimonial:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const input = await parseSubmissionInput(request);
    if (!input) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const result = await submitTestimonial(input, getRequestOrigin(request));
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("Submit testimonial error:", error);
    return NextResponse.json(
      { error: "Unable to submit your testimonial right now." },
      { status: 500 }
    );
  }
}
