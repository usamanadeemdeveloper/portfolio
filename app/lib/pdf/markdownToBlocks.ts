import { PdfBlock } from "./types";

function stripInlineMarkdown(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateAtWord(text: string, maxLength: number): string {
  const normalized = text.trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, Math.max(0, maxLength - 3));
  const lastSpace = slice.lastIndexOf(" ");
  const boundary = lastSpace > maxLength * 0.6 ? lastSpace : slice.length;
  return `${slice.slice(0, boundary).trimEnd()}...`;
}

export function markdownToBlocks(markdown?: string | null): PdfBlock[] {
  if (!markdown) return [];

  const lines = markdown.split(/\r?\n/);
  const blocks: PdfBlock[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length === 0) return;
    const joined = stripInlineMarkdown(paragraphBuffer.join(" "));
    if (joined) blocks.push({ type: "paragraph", text: joined });
    paragraphBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^[-*_]{3,}$/.test(line)) {
      flushParagraph();
      continue;
    }

    const headingMatch = line.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      const text = stripInlineMarkdown(headingMatch[1]);
      if (text) blocks.push({ type: "heading", text });
      continue;
    }

    const bulletMatch = line.match(/^(?:[-*+]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      const text = stripInlineMarkdown(bulletMatch[1]);
      if (text) blocks.push({ type: "bullet", text });
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();
  return blocks;
}
