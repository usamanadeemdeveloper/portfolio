import type { AgentAction } from "@/app/lib/ai/agentBridge";

export type ParsedAgentMessage = {
  cleanContent: string;
  actions: AgentAction[];
  followUpChips: string[];
};

const ACTION_REGEX = /\[\[AGENT_ACTION:(\{[\s\S]*?\})\]\]/g;
const CHIPS_REGEX = /\[\[FOLLOW_UP_CHIPS:(\[[\s\S]*?\])\]\]/g;
const LEGACY_DRAFT_REGEX = /\[\[TESTIMONIAL_DRAFT:(\{[\s\S]*?\})\]\]/g;

export function parseAgentMessage(content: string): ParsedAgentMessage {
  let clean = content;
  const actions: AgentAction[] = [];
  let followUpChips: string[] = [];

  for (const match of content.matchAll(ACTION_REGEX)) {
    clean = clean.replace(match[0], "");
    try {
      const parsed = JSON.parse(match[1]) as AgentAction;
      if (parsed && typeof parsed.type === "string") {
        actions.push(parsed);
      }
    } catch {
      // Ignore malformed action JSON
    }
  }

  // Backward-compatible support for [[TESTIMONIAL_DRAFT:...]]
  for (const match of content.matchAll(LEGACY_DRAFT_REGEX)) {
    clean = clean.replace(match[0], "");
    try {
      const parsed = JSON.parse(match[1]) as {
        name?: string;
        role?: string;
        company?: string;
        projectTitles?: string[];
        quote?: string;
      };
      if (parsed?.quote?.trim()) {
        actions.push({
          type: "open_review_form",
          payload: parsed,
        });
      }
    } catch {
      // Ignore malformed draft JSON
    }
  }

  for (const match of content.matchAll(CHIPS_REGEX)) {
    clean = clean.replace(match[0], "");
    try {
      const parsed = JSON.parse(match[1]) as unknown;
      if (Array.isArray(parsed)) {
        followUpChips = parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 3);
      }
    } catch {
      // Ignore malformed chips JSON
    }
  }

  // Strip incomplete streaming tags at the tail
  const partialMarkers = [
    "[[AGENT_ACTION",
    "[[FOLLOW_UP_CHIPS",
    "[[TESTIMONIAL_DRAFT",
  ];
  for (const marker of partialMarkers) {
    const idx = clean.indexOf(marker);
    if (idx !== -1) {
      clean = clean.slice(0, idx);
    }
  }

  return {
    cleanContent: clean.trim(),
    actions,
    followUpChips,
  };
}
