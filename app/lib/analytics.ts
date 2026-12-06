"use client";

import posthog from "posthog-js";

function isPostHogEnabled(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    !window.location.pathname.startsWith("/studio")
  );
}

export function trackCaseStudyPdfDownloaded(params: {
  scope: "full" | "single";
  slug?: string;
}) {
  if (!isPostHogEnabled()) return;
  posthog.capture("case_study_pdf_downloaded", {
    scope: params.scope,
    ...(params.slug ? { slug: params.slug } : {}),
  });
}

export function trackAiDrawerOpened(
  source: "button" | "shortcut" | "event"
) {
  if (!isPostHogEnabled()) return;
  posthog.capture("ai_drawer_opened", { source });
}

export function trackAiQuestionAsked(promptLength: number) {
  if (!isPostHogEnabled()) return;
  posthog.capture("ai_question_asked", { prompt_length: promptLength });
}

export function trackProjectLiveClicked(params: {
  title?: string | null;
  slug?: string | null;
}) {
  if (!isPostHogEnabled()) return;
  posthog.capture("project_live_clicked", {
    ...(params.title ? { title: params.title } : {}),
    ...(params.slug ? { slug: params.slug } : {}),
  });
}
