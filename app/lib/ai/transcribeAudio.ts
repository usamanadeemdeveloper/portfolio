import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { fetchSanityData } from "@/sanity/lib/fetchSanityData";

const GROQ_TRANSCRIBE_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const WHISPER_MODEL = "whisper-large-v3";
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

export type TranscribeResult =
  | { ok: true; text: string }
  | { ok: false; status: number; error: string };

let cachedVocabTerms: { terms: string; expiresAt: number } | null = null;

async function getPortfolioVocabularyHint(): Promise<string> {
  if (cachedVocabTerms && Date.now() < cachedVocabTerms.expiresAt) {
    return cachedVocabTerms.terms;
  }

  try {
    const { pageInfo, skills, projects } = await fetchSanityData();
    const terms = new Set<string>([
      pageInfo?.name || "Usama Nadeem",
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Sanity",
      "PostHog",
      "Resend",
      "Supabase",
    ]);

    for (const s of skills ?? []) {
      if (s?.title?.trim()) terms.add(s.title.trim());
    }
    for (const p of projects ?? []) {
      if (p?.title?.trim()) terms.add(p.title.trim());
    }

    const joined = Array.from(terms).slice(0, 45).join(", ");
    cachedVocabTerms = { terms: joined, expiresAt: Date.now() + 5 * 60 * 1000 };
    return joined;
  } catch {
    return "Usama Nadeem, Next.js, React, TypeScript, Sanity, Tailwind CSS, Supabase";
  }
}

async function transcribeWithGemini(params: {
  audioFile: File;
  vocabHint: string;
  language?: string;
}): Promise<string | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return null;

  const buffer = Buffer.from(await params.audioFile.arrayBuffer());
  const base64Audio = buffer.toString("base64");
  const rawMime = params.audioFile.type || "audio/webm";
  const mimeType = rawMime.split(";")[0].trim() || "audio/webm";

  const langHint =
    params.language === "ur"
      ? "The speaker is likely speaking Urdu or mixed Urdu/English."
      : params.language === "ar"
        ? "The speaker is likely speaking Arabic."
        : "The speaker may be speaking any language (e.g. English, Urdu, Roman Urdu, German, French, Spanish, Arabic, etc.). Detect and transcribe accurately in the spoken language.";

  const ai = new GoogleGenAI({ apiKey: geminiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
          {
            text: `Transcribe this audio clip verbatim into clean text. ${langHint}
Important portfolio domain vocabulary (spell these accurately if spoken, e.g. "Next.js" not "Nexus"): ${params.vocabHint}.
If the speaker corrects themselves mid-sentence, still transcribe accurately. Output ONLY the transcript text with no quotes or extra commentary.`,
          },
        ],
      },
    ],
    config: {
      temperature: 0.1,
      maxOutputTokens: 300,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
    },
  });

  return response.text?.trim() || null;
}

async function transcribeWithGroq(params: {
  audioFile: File;
  vocabHint: string;
  language?: string;
}): Promise<string | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return null;

  const formData = new FormData();
  formData.append(
    "file",
    params.audioFile,
    params.audioFile.name || "voice.webm"
  );
  formData.append("model", WHISPER_MODEL);
  formData.append("prompt", params.vocabHint.slice(0, 220));

  if (params.language && /^[a-z]{2}$/i.test(params.language)) {
    formData.append("language", params.language.toLowerCase());
  }

  const response = await fetch(GROQ_TRANSCRIBE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${groqKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("Groq Whisper error:", response.status, errText);
    return null;
  }

  const data = (await response.json().catch(() => null)) as {
    text?: string;
  } | null;
  return data?.text?.trim() || null;
}

export async function transcribeAudioWithGroq(params: {
  audioFile: File;
  language?: string;
}): Promise<TranscribeResult> {
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
    return {
      ok: false,
      status: 503,
      error: "No server transcription key configured.",
    };
  }

  if (params.audioFile.size === 0) {
    return {
      ok: false,
      status: 400,
      error: "Recorded audio is empty.",
    };
  }

  if (params.audioFile.size > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      status: 400,
      error: "Audio recording must be 10 MB or smaller.",
    };
  }

  const vocabHint = await getPortfolioVocabularyHint();

  // Prefer Gemini native audio (domain-aware for Next.js, Sanity, project names, Urdu/English)
  try {
    const geminiText = await transcribeWithGemini({
      audioFile: params.audioFile,
      vocabHint,
      language: params.language,
    });
    if (geminiText) {
      return { ok: true, text: geminiText };
    }
  } catch (err) {
    console.warn("Gemini audio transcription fallback to Groq:", err);
  }

  // Fallback to Groq whisper-large-v3
  const groqText = await transcribeWithGroq({
    audioFile: params.audioFile,
    vocabHint,
    language: params.language,
  });
  if (groqText) {
    return { ok: true, text: groqText };
  }

  return {
    ok: false,
    status: 502,
    error: "Unable to transcribe audio right now.",
  };
}
