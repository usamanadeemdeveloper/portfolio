import { GoogleGenAI } from "@google/genai";

const TTS_MODELS = ["gemini-2.5-flash-tts", "gemini-3.8-flash-lite-tts"] as const;
const DEFAULT_VOICE = "Puck"; // Crisp, natural, conversational AI voice
const GROQ_TTS_URL = "https://api.groq.com/openai/v1/audio/speech";

function pcmToWavBuffer(
  pcmData: Buffer,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmData.length, 40);

  return Buffer.concat([header, pcmData]);
}

export function cleanTextForSpeech(rawText: string): string {
  return rawText
    .replace(/\[\[AGENT_ACTION:[\s\S]*?\]\]/g, "")
    .replace(/\[\[FOLLOW_UP_CHIPS:[\s\S]*?\]\]/g, "")
    .replace(/\[\[TESTIMONIAL_DRAFT:[\s\S]*?\]\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[`*_#>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 750);
}

async function synthesizeWithGroqOrpheus(
  text: string
): Promise<{ audio: Buffer; mimeType: string } | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return null;

  // Orpheus enforces a 200-character limit per request
  const clipped = text.length <= 195 ? text : `${text.slice(0, 190).trim()}...`;

  try {
    const response = await fetch(GROQ_TTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "canopylabs/orpheus-v1-english",
        input: clipped,
        voice: "troy",
        response_format: "wav",
      }),
    });

    if (!response.ok) return null;
    const arrayBuf = await response.arrayBuffer();
    return { audio: Buffer.from(arrayBuf), mimeType: "audio/wav" };
  } catch {
    return null;
  }
}

export type SynthesizeResult =
  | { ok: true; audio: Buffer; mimeType: string }
  | { ok: false; status: number; error: string };

function isNonEnglishOrRomanUrdu(
  text: string,
  preferredLanguage?: string
): boolean {
  if (
    preferredLanguage === "ur" ||
    preferredLanguage === "roman-ur" ||
    preferredLanguage === "ar"
  ) {
    return true;
  }
  if (/[\u0600-\u06FF]/.test(text)) return true;
  return /\b(nahi|haan|kya|mein|hain|hai|ke|ka|ki|aur|aap|karo|mutabiq|waghera|jaise|matlab)\b/i.test(
    text
  );
}

function buildTtsPrompt(text: string, preferredLanguage?: string): string {
  const hasArabicUrduScript = /[\u0600-\u06FF]/.test(text);

  if (preferredLanguage === "ur" || (hasArabicUrduScript && preferredLanguage !== "ar")) {
    return `Speak in natural, fluent, confident Pakistani Urdu (and pronounce any English tech terms cleanly)—warm and conversational like a live call, never robotic or like dictation:\n\n${text}`;
  }

  if (
    preferredLanguage === "roman-ur" ||
    (!hasArabicUrduScript && isNonEnglishOrRomanUrdu(text, preferredLanguage))
  ) {
    return `The following text is Roman Urdu (Pakistani Urdu written in the Latin alphabet, mixed with English tech terms). Speak it in natural, fluent, confident Pakistani Urdu pronunciation—NOT English phonetics, and never robotic or like dictation:\n\n${text}`;
  }

  if (preferredLanguage === "ar") {
    return `Speak in natural, fluent, confident Arabic—warm and conversational like a live call, never robotic or like dictation:\n\n${text}`;
  }

  return `Speak naturally and conversationally at a brisk, warm, confident pace in the language of the text—like a smart colleague on a live voice call, never robotic or like dictation:\n\n${text}`;
}

export async function synthesizeSpeech(
  rawText: string,
  preferredLanguage?: string
): Promise<SynthesizeResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && !process.env.GROQ_API_KEY) {
    return {
      ok: false,
      status: 503,
      error: "Voice synthesis is not configured (missing GEMINI_API_KEY).",
    };
  }

  const text = cleanTextForSpeech(rawText);
  if (!text) {
    return {
      ok: false,
      status: 400,
      error: "No speakable text provided.",
    };
  }

  const ttsPrompt = buildTtsPrompt(text, preferredLanguage);

  if (apiKey) {
    const ai = new GoogleGenAI({ apiKey });

    for (const model of TTS_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: "user",
              parts: [{ text: ttsPrompt }],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: DEFAULT_VOICE,
                },
              },
            },
          },
        });

        const part = response.candidates?.[0]?.content?.parts?.find(
          (p) => p.inlineData?.data
        );
        const inlineData = part?.inlineData;
        if (!inlineData?.data) continue;

        const rawBuffer = Buffer.from(inlineData.data, "base64");
        const mime = inlineData.mimeType || "audio/L16;rate=24000";

        if (mime.includes("wav")) {
          return { ok: true, audio: rawBuffer, mimeType: "audio/wav" };
        }

        if (mime.includes("mp3") || mime.includes("mpeg")) {
          return { ok: true, audio: rawBuffer, mimeType: "audio/mpeg" };
        }

        const rateMatch = mime.match(/rate=(\d+)/i);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
        const wavBuffer = pcmToWavBuffer(rawBuffer, sampleRate);
        return { ok: true, audio: wavBuffer, mimeType: "audio/wav" };
      } catch (err) {
        console.warn(`Gemini TTS (${model}) failed:`, err);
      }
    }
  }

  // Fallback to Groq Orpheus if configured (English-only model)
  if (!isNonEnglishOrRomanUrdu(text, preferredLanguage)) {
    const groqAudio = await synthesizeWithGroqOrpheus(text);
    if (groqAudio) {
      return { ok: true, ...groqAudio };
    }
  }

  return {
    ok: false,
    status: 502,
    error: "AI voice synthesis is temporarily unavailable.",
  };
}
