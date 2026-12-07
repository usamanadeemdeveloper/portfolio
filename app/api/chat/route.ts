import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/app/lib/ai/rateLimit";
import {
  streamPortfolioChat,
  type PreferredLanguage,
} from "@/app/lib/ai/chatService";
import type { SimpleChatMessage } from "@/app/lib/ai/groqFallback";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: "Too many questions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      messages?: SimpleChatMessage[];
      preferredLanguage?: PreferredLanguage;
    } | null;

    const rawMessages = body?.messages;
    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return NextResponse.json(
        { error: "A non-empty messages array is required." },
        { status: 400 }
      );
    }

    const sanitizedMessages = rawMessages
      .slice(-10)
      .filter(
        (m): m is SimpleChatMessage =>
          (m?.role === "user" || m?.role === "assistant") &&
          typeof m?.content === "string" &&
          m.content.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 2500),
      }));

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "The latest message must be from the user." },
        { status: 400 }
      );
    }

    const readable = await streamPortfolioChat({
      messages: sanitizedMessages,
      preferredLanguage: body?.preferredLanguage,
      signal: request.signal,
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof (error as { status: unknown }).status === "number"
        ? (error as { status: number }).status
        : 500;

    console.error("Chat API error:", error);

    if (status === 503) {
      return NextResponse.json(
        { error: "AI assistant is not configured yet (missing API key)." },
        { status: 503 }
      );
    }

    if (status === 429) {
      return NextResponse.json(
        { error: "AI rate limit reached. Please try again in a moment." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "Unable to process your question right now." },
      { status: 500 }
    );
  }
}
