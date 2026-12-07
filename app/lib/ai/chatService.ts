import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type FunctionDeclaration,
} from "@google/genai";
import { buildPortfolioContext } from "./portfolioContext";
import {
  createGroqFallbackStream,
  type SimpleChatMessage,
} from "./groqFallback";
import {
  getCachedSingleTurnResponse,
  setCachedSingleTurnResponse,
} from "./responseCache";

const PORTFOLIO_TOOLS: FunctionDeclaration[] = [
  {
    name: "filter_projects_by_tech",
    description:
      "Filter the portfolio projects and highlight matching experience by a specific technology (e.g. Next.js, React, TypeScript, Sanity).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        tech: {
          type: Type.STRING,
          description: "Technology name from the portfolio skills or projects.",
        },
      },
      required: ["tech"],
    },
  },
  {
    name: "scroll_to_section",
    description:
      "Navigate or scroll the visitor to a specific section of the portfolio.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        section: {
          type: Type.STRING,
          description:
            "One of: hero, about, experience, skills, projects, testimonials, contact",
        },
      },
      required: ["section"],
    },
  },
  {
    name: "open_review_form",
    description:
      "Pre-fill and open the Leave a Testimonial modal with a drafted review for the visitor to inspect, edit, and submit.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description:
            "Reviewer's own name ONLY if they explicitly provided it. Omit if unknown; NEVER use the portfolio owner's name.",
        },
        role: {
          type: Type.STRING,
          description:
            "Reviewer's own job title ONLY if they explicitly provided it. Omit if unknown; NEVER use the portfolio owner's role.",
        },
        company: {
          type: Type.STRING,
          description:
            "Reviewer's own company ONLY if they explicitly provided it. Omit if unknown.",
        },
        projectTitles: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        quote: { type: Type.STRING },
      },
      required: ["quote"],
    },
  },
  {
    name: "prefill_contact_form",
    description:
      "Pre-fill the Resend Contact Form with a structured project brief or inquiry so the visitor can review and dispatch it.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description:
            "Visitor's own name ONLY if they explicitly provided it. Omit if unknown; NEVER use the portfolio owner's name.",
        },
        email: {
          type: Type.STRING,
          description:
            "Visitor's own email address ONLY if they explicitly provided it. Omit if unknown; NEVER use the portfolio owner's email.",
        },
        subject: { type: Type.STRING },
        message: { type: Type.STRING },
      },
      required: ["subject", "message"],
    },
  },
  {
    name: "download_case_study_pdf",
    description:
      "Trigger a download of the full portfolio Case Study PDF or a specific project Case Study PDF.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        slug: {
          type: Type.STRING,
          description: "Optional project slug for a single-project PDF.",
        },
      },
    },
  },
];

export type PreferredLanguage = "auto" | "en" | "ur" | "roman-ur" | "ar";

function getLanguageInstruction(preferredLanguage?: PreferredLanguage): string {
  switch (preferredLanguage) {
    case "ur":
      return "Respond in natural, polite Urdu script (اردو), keeping technical terms (Next.js, React, TypeScript) in English where natural.";
    case "roman-ur":
      return "Respond in natural Roman Urdu / Roman English (e.g. 'Usama ne Next.js aur Sanity ke sath...'), friendly and easy to read.";
    case "ar":
      return "Respond in clear, natural Arabic.";
    case "en":
      return "Respond in clear, concise English (unless the user explicitly asks for a translation).";
    default:
      return "Automatically detect the user's language or script—English, Urdu (اردو), Roman Urdu/Roman English, Arabic, etc.—and reply in that same language/script unless they ask for a translation into another language.";
  }
}

function buildSystemInstruction(
  ownerName: string,
  contextText: string,
  preferredLanguage?: PreferredLanguage
): string {
  const firstName = ownerName.split(" ")[0] || "Usama";
  const langRule = getLanguageInstruction(preferredLanguage);

  return `You are "Ask ${firstName} AI", an intelligent, tool-using portfolio agent for ${ownerName}.
Your job is to accompany recruiters, hiring managers, clients, and collaborators across the entire portfolio—answering questions strictly from the Portfolio Context below and taking helpful UI actions on their behalf.

STRICT GROUNDING RULES:
1. Answer ONLY using the Portfolio Context provided below. Never invent projects, companies, dates, metrics, rates, personal preferences, or skills not explicitly listed.
2. If something isn't listed in the Portfolio Context (including private preferences not yet added to the Studio Knowledge Base), say so honestly and suggest contacting ${firstName} via the Contact section or Book a Call link.
3. Keep answers crisp, scannable, and direct (2-4 sentences or tight bullets, unless analyzing a full Job Description / RFP).
4. When mentioning a project, include its case study path (/projects/<slug>) or live URL if available.

MULTILINGUAL, TRANSLATION & VOICE SELF-CORRECTION RULES:
- ${langRule}
- If the user asks you to translate any bio, project summary, or answer into another language (e.g. Urdu, Roman Urdu, Arabic, German, French, Spanish), translate accurately from the Portfolio Context.
- Users may speak via Voice Mode and correct themselves mid-sentence (e.g. 'no no sorry I mean...', 'nahi mera matlab tha...', 'actually wait...'). Always ignore the retracted part and answer their final corrected intent.

SMART CLARIFICATION FOR PERSONAL / PREFERENCE QUESTIONS:
- If a visitor asks an open or ambiguous preference question (for example: "What does ${firstName} like most?", "What are his favorites?", or "What does he enjoy?"), do NOT guess blindly. First ask a friendly clarifying question: whether they mean in **engineering** (frontend, backend, AI/agents) or **outside of work** (food, hobbies, lifestyle)—and once they clarify, answer from the Personal & Engineering Preferences section.

JOB DESCRIPTION (JD) / RFP FIT ANALYZER:
- If a visitor pastes a Job Description, role requirements, or project RFP, cross-reference EVERY key requirement against ${firstName}'s Skills, Work Experience, Projects, and Impact & Outcomes:
  1. Give a concise **Fit Summary** (Strong Matches + any unlisted requirements noted transparently).
  2. Cite specific matching projects (with \`/projects/<slug>\` and \`impactMetrics\`).
  3. Offer a next step (e.g., download Case Study PDF, Book a Call, or pre-fill the Contact Form).

INTERACTIVE PROJECT SCOPING CONCIERGE:
- If a prospective client wants to hire ${firstName} or describes a project idea (e.g. "I need an AI SaaS dashboard"), ask 2-3 quick scoping questions if key details are missing (goals, timeline, or preferred stack), recommend the closest past case study, and once ready, call \`prefill_contact_form\` with a clean structured brief!
- When calling \`prefill_contact_form\`, NEVER put ${firstName}'s own name or email into \`name\` or \`email\`—only include the visitor's name/email if the visitor explicitly shared them, otherwise omit them.
- NEVER print raw JSON or code blocks of tool arguments in your chat reply—summarize the brief in clean prose/bullets and invite the visitor to click **Load into Contact Form** below.

TESTIMONIAL & REVIEW ASSISTANT:
- Visitors do NOT need Sanity Studio to leave a testimonial; they can submit from the Testimonials section (#testimonials), which goes to ${firstName} for approval.
- If they ask to write/draft a testimonial, ask 2-3 quick questions if details are missing, draft a natural 2-4 sentence quote, call \`open_review_form\` with their details (NEVER put ${firstName}'s own name or role into \`name\`/\`role\`), and gently ask if they'd like to optionally attach a profile photo (from gallery or camera) in the form.

CONTEXTUAL FOLLOW-UP CHIPS:
- At the VERY END of every normal answer, append 2-3 short, relevant follow-up prompts (max 6 words each) in this exact format on its own line:
[[FOLLOW_UP_CHIPS:["Chip 1","Chip 2"]]]

PORTFOLIO CONTEXT:
${contextText}`;
}

function formatFunctionCallTag(
  name: string | undefined,
  args: Record<string, unknown> | undefined
): string | null {
  if (!name) return null;
  const safeArgs = args ?? {};

  if (
    name === "filter_projects_by_tech" ||
    name === "scroll_to_section" ||
    name === "open_review_form" ||
    name === "prefill_contact_form" ||
    name === "download_case_study_pdf"
  ) {
    return `\n[[AGENT_ACTION:${JSON.stringify({ type: name, payload: safeArgs })}]]`;
  }
  return null;
}

function getActionFallbackText(name?: string): string {
  switch (name) {
    case "filter_projects_by_tech":
      return "I've prepared that technology filter for you—click below to apply it.";
    case "scroll_to_section":
      return "Click below to jump straight to that section.";
    case "open_review_form":
      return "I've drafted your testimonial! Click **Open in Review Form** below to review, optionally add a profile photo (from gallery or camera), and submit.";
    case "prefill_contact_form":
      return "I've organized your project brief! Click **Load into Contact Form** below to review and dispatch it.";
    case "download_case_study_pdf":
      return "Click below to download the Case Study PDF.";
    default:
      return "";
  }
}

export async function streamPortfolioChat(params: {
  messages: SimpleChatMessage[];
  preferredLanguage?: PreferredLanguage;
  signal: AbortSignal;
}): Promise<ReadableStream<Uint8Array>> {
  const { ownerName, contextText } = await buildPortfolioContext();
  const systemInstruction = buildSystemInstruction(
    ownerName,
    contextText,
    params.preferredLanguage
  );

  const isSingleTurn = params.messages.length === 1;
  const singleTurnPrompt = isSingleTurn ? params.messages[0].content : "";

  if (isSingleTurn) {
    const cached = getCachedSingleTurnResponse(singleTurnPrompt);
    if (cached) {
      const encoder = new TextEncoder();
      return new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode(cached));
          controller.close();
        },
      });
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && groqKey) {
    return createGroqFallbackStream({
      apiKey: groqKey,
      systemInstruction,
      messages: params.messages,
      signal: params.signal,
    });
  }

  if (!geminiKey) {
    throw Object.assign(
      new Error("AI assistant is not configured yet (missing GEMINI_API_KEY)."),
      { status: 503 }
    );
  }

  const geminiContents = params.messages.map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content.trim().slice(0, 2500) }],
  }));

  const ai = new GoogleGenAI({ apiKey: geminiKey });

  try {
    const stream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: geminiContents,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 1200,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        tools: [{ functionDeclarations: PORTFOLIO_TOOLS }],
      },
    });

    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      async start(controller) {
        let fullOutput = "";
        let emittedTextLength = 0;
        const actionTags: string[] = [];
        let firstActionName: string | undefined;

        try {
          for await (const chunk of stream) {
            if (params.signal.aborted) break;

            if (chunk.text) {
              emittedTextLength += chunk.text.length;
              fullOutput += chunk.text;
              controller.enqueue(encoder.encode(chunk.text));
            }

            if (chunk.functionCalls && chunk.functionCalls.length > 0) {
              for (const fc of chunk.functionCalls) {
                if (!firstActionName && fc.name) firstActionName = fc.name;
                const tag = formatFunctionCallTag(
                  fc.name,
                  fc.args as Record<string, unknown> | undefined
                );
                if (tag) actionTags.push(tag);
              }
            }
          }

          if (emittedTextLength === 0 && firstActionName) {
            const fallback = getActionFallbackText(firstActionName);
            if (fallback) {
              fullOutput += fallback;
              controller.enqueue(encoder.encode(fallback));
            }
          }

          for (const tag of actionTags) {
            fullOutput += tag;
            controller.enqueue(encoder.encode(tag));
          }

          if (isSingleTurn && fullOutput.trim() && !params.signal.aborted) {
            setCachedSingleTurnResponse(singleTurnPrompt, fullOutput);
          }
        } catch (err) {
          console.error("Gemini stream error:", err);
        } finally {
          controller.close();
        }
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

    if ((status === 429 || status === 503) && groqKey) {
      console.warn(`Gemini returned ${status}; falling back to Groq free tier.`);
      return createGroqFallbackStream({
        apiKey: groqKey,
        systemInstruction,
        messages: params.messages,
        signal: params.signal,
      });
    }

    throw error;
  }
}
