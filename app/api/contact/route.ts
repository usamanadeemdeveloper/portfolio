import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/app/lib/ai/rateLimit";
import {
  submitContact,
  type SubmitContactInput,
} from "@/app/lib/contact/submitContact";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(`contact:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many messages. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as
      | Partial<SubmitContactInput>
      | null;

    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const result = await submitContact({
      name: body.name || "",
      email: body.email || "",
      subject: body.subject || "",
      message: body.message || "",
      website: body.website,
    });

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
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
