"use client";

function isPostHogEnabled(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    !window.location.pathname.startsWith("/studio")
  );
}

function captureEvent(event: string, properties?: Record<string, unknown>) {
  if (!isPostHogEnabled()) return;
  void import("posthog-js").then(({ default: posthog }) => {
    if (posthog.__loaded) {
      posthog.capture(event, properties);
    }
  });
}

export function trackCaseStudyPdfDownloaded(params: {
  scope: "full" | "single";
  slug?: string;
}) {
  captureEvent("case_study_pdf_downloaded", {
    scope: params.scope,
    ...(params.slug ? { slug: params.slug } : {}),
  });
}

export function trackAiDrawerOpened(
  source: "button" | "shortcut" | "event"
) {
  captureEvent("ai_drawer_opened", { source });
}

export function trackAiQuestionAsked(promptLength: number) {
  captureEvent("ai_question_asked", { prompt_length: promptLength });
}

export function trackProjectLiveClicked(params: {
  title?: string | null;
  slug?: string | null;
}) {
  captureEvent("project_live_clicked", {
    ...(params.title ? { title: params.title } : {}),
    ...(params.slug ? { slug: params.slug } : {}),
  });
}
