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
  void import("posthog-js")
    .then(({ default: posthog }) => {
      if (posthog.__loaded) {
        posthog.capture(event, properties);
      }
    })
    .catch(() => {});
}

export function identifyVisitor(params: {
  email?: string | null;
  name?: string | null;
  role?: string | null;
  company?: string | null;
  source: "contact_form" | "testimonial_form";
}) {
  if (!isPostHogEnabled()) return;
  const distinctId = params.email?.trim().toLowerCase();
  if (!distinctId || !distinctId.includes("@")) return;

  const setProps: Record<string, string> = { email: distinctId };
  if (params.name?.trim()) setProps.name = params.name.trim();
  if (params.role?.trim()) setProps.role = params.role.trim();
  if (params.company?.trim()) setProps.company = params.company.trim();

  void import("posthog-js")
    .then(({ default: posthog }) => {
      if (posthog.__loaded) {
        posthog.identify(distinctId, setProps, {
          first_identified_source: params.source,
        });
      }
    })
    .catch(() => {});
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

export function trackContactFormSubmitted(params: { prefilledByAi: boolean }) {
  captureEvent("contact_form_submitted", {
    prefilled_by_ai: params.prefilledByAi,
  });
}

export function trackTestimonialSubmitted(params: {
  projectCount: number;
  fromAi: boolean;
}) {
  captureEvent("testimonial_submitted", {
    project_count: params.projectCount,
    from_ai: params.fromAi,
  });
}
