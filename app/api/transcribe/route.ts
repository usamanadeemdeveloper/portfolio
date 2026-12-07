import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/app/lib/ai/rateLimit";
import { transcribeAudioWithGroq } from "@/app/lib/ai/transcribeAudio";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(`transcribe:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many voice requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Invalid multipart form data." },
        { status: 400 }
      );
    }

    const audio = formData.get("audio");
    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "Missing audio file." },
        { status: 400 }
      );
    }

    const language = String(formData.get("language") || "").trim() || undefined;
    const result = await transcribeAudioWithGroq({
      audioFile: audio,
      language,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ text: result.text });
  } catch (error) {
    console.error("Transcribe API error:", error);
    return NextResponse.json(
      { error: "Unable to transcribe audio right now." },
      { status: 500 }
    );
  }
}
