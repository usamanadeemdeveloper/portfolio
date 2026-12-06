import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildPortfolioContext } from "@/app/lib/ai/portfolioContext";
import { isRateLimited } from "@/app/lib/ai/rateLimit";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI assistant is not configured yet (missing GEMINI_API_KEY)." },
        { status: 503 }
      );
    }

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
      messages?: ChatMessage[];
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
        (m): m is ChatMessage =>
          (m?.role === "user" || m?.role === "assistant") &&
          typeof m?.content === "string" &&
          m.content.trim().length > 0
      )
      .map((m) => ({
        role: m.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: m.content.trim().slice(0, 1000) }],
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

    const { ownerName, contextText } = await buildPortfolioContext();

    const systemInstruction = `You are "Ask ${ownerName.split(" ")[0]} AI", a concise, helpful portfolio assistant for ${ownerName}.
Your job is to help busy recruiters, hiring managers, and prospective clients quickly evaluate ${ownerName}'s background, projects, tech stack, and availability—and help clients or teammates write & submit testimonials.

STRICT RULES:
1. Answer ONLY using the Portfolio Context provided below. Never invent projects, companies, dates, metrics, rates, or skills that are not explicitly listed.
2. If a question asks for something not in the context (e.g. salary expectations, private client details, or unlisted technologies), clearly say it isn't listed on the portfolio and suggest reaching out via the Contact section or email.
3. Keep answers crisp, scannable, and direct (2–4 sentences or short bullet points).
4. When mentioning a project, include its case study path (e.g. /projects/slug) or live URL if available in the context.

TESTIMONIAL & REVIEW ASSISTANT RULES:
- Visitors do NOT need Sanity Studio to leave a testimonial. They can click "Leave a Review" in the Testimonials section (#testimonials), and submissions are sent to ${ownerName} for approval before going live.
- If a user asks how to add a testimonial or asks you to help write/draft a testimonial:
  1. If you don't yet know their name, role/company, which project/collaboration it's about, or what stood out (e.g. UI/UX, speed, architecture, communication) or preferred tone, ask 2–3 quick, friendly questions first.
  2. Once they provide details, write a natural, authentic, non-cliché testimonial quote (2–4 sentences) tailored to their experience.
  3. At the VERY END of that response, append a single-line structured tag in this exact format so the UI can pre-fill the Review Form for them (if they worked on multiple projects, include all matching titles in "projectTitles"):
[[TESTIMONIAL_DRAFT:{"name":"Their Name","role":"Their Role","company":"Their Company or empty string","projectTitles":["Matching Project 1","Matching Project 2"],"quote":"The drafted testimonial quote"}]]
  4. Invite them to click **"Open in Review Form"** below the message, review or tweak anything, and gently ask if they'd like to optionally add a profile photo (from their gallery or camera) in the form before submitting for ${ownerName}'s approval.

PORTFOLIO CONTEXT:
${contextText}`;

    const ai = new GoogleGenAI({ apiKey });
    const stream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: sanitizedMessages,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 1024,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      },
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (request.signal.aborted) break;
            const text = chunk.text;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
        } catch (err) {
          console.error("Gemini stream error:", err);
        } finally {
          controller.close();
        }
      },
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
