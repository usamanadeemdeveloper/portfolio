import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/app/lib/ai/rateLimit";
import { synthesizeSpeech } from "@/app/lib/ai/synthesizeSpeech";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(`tts:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many voice playback requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      text?: string;
      preferredLanguage?: string;
    } | null;

    const text = body?.text?.trim() || "";
    if (!text) {
      return NextResponse.json(
        { error: "Text is required for speech synthesis." },
        { status: 400 }
      );
    }

    const result = await synthesizeSpeech(text, body?.preferredLanguage);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return new Response(new Uint8Array(result.audio), {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TTS API error:", error);
    return NextResponse.json(
      { error: "Unable to synthesize speech right now." },
      { status: 500 }
    );
  }
}
