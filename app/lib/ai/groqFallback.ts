export type SimpleChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_FALLBACK_MODEL = "llama-3.3-70b-versatile";

export async function createGroqFallbackStream(params: {
  apiKey: string;
  systemInstruction: string;
  messages: SimpleChatMessage[];
  signal: AbortSignal;
}): Promise<ReadableStream<Uint8Array>> {
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_FALLBACK_MODEL,
      stream: true,
      temperature: 0.3,
      max_tokens: 1024,
      messages: [
        { role: "system", content: params.systemInstruction },
        ...params.messages,
      ],
    }),
    signal: params.signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(`Groq fallback failed with status ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          if (params.signal.aborted) break;
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const dataStr = trimmed.slice(5).trim();
            if (dataStr === "[DONE]") continue;

            try {
              const parsed = JSON.parse(dataStr) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                controller.enqueue(encoder.encode(content));
              }
            } catch {
              // Ignore malformed SSE chunk
            }
          }
        }
      } catch (err) {
        console.error("Groq stream error:", err);
      } finally {
        controller.close();
      }
    },
  });
}
