"use client";

import posthog from "posthog-js";

function isPostHogReady(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    Boolean(posthog.__loaded)
  );
}

export function trackCaseStudyPdfDownloaded(params: {
  scope: "full" | "single";
  slug?: string;
}) {
  if (!isPostHogReady()) return;
  posthog.capture("case_study_pdf_downloaded", {
    scope: params.scope,
    ...(params.slug ? { slug: params.slug } : {}),
  });
}

export function trackAiDrawerOpened(
  source: "button" | "shortcut" | "event"
) {
  if (!isPostHogReady()) return;
  posthog.capture("ai_drawer_opened", { source });
}

export function trackAiQuestionAsked(promptLength: number) {
  if (!isPostHogReady()) return;
  posthog.capture("ai_question_asked", { prompt_length: promptLength });
}

export function trackProjectLiveClicked(params: {
  title?: string | null;
  slug?: string | null;
}) {
  if (!isPostHogReady()) return;
  posthog.capture("project_live_clicked", {
    ...(params.title ? { title: params.title } : {}),
    ...(params.slug ? { slug: params.slug } : {}),
  });
}
