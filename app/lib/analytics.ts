"use client";

import type { ProjectLinkKind } from "./projectLink";
import type { ReferralProfile } from "./referrals";

function isPostHogEnabled(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    !window.location.pathname.startsWith("/studio")
  );
}

function withLoadedPostHog(
  fn: (posthog: typeof import("posthog-js").default) => void,
  retriesLeft = 5
) {
  if (!isPostHogEnabled()) return;
  void import("posthog-js")
    .then(({ default: posthog }) => {
      if (posthog.__loaded) {
        fn(posthog);
      } else if (retriesLeft > 0) {
        window.setTimeout(() => withLoadedPostHog(fn, retriesLeft - 1), 350);
      }
    })
    .catch(() => {});
}

function captureEvent(event: string, properties?: Record<string, unknown>) {
  withLoadedPostHog((posthog) => {
    posthog.capture(event, properties);
  });
}

export type PostHogClientLike = Pick<
  typeof import("posthog-js").default,
  "identify" | "capture"
>;

export function applyReferralIdentity(
  posthog: PostHogClientLike,
  slug: string,
  profile: ReferralProfile
) {
  const distinctId = `invite:${slug}`;
  const setOnceProps = {
    name: profile.name,
    company: profile.company || "Unknown",
    role: profile.role || "Unknown",
    email: "Unknown",
    first_identified_source: "referral_link",
  };

  posthog.identify(distinctId, { invite_ref: slug }, setOnceProps);
  posthog.capture("referral_link_opened", {
    ref: slug,
    name: profile.name,
  });
}

export function identifyVisitor(params: {
  email?: string | null;
  name?: string | null;
  role?: string | null;
  company?: string | null;
  source: "contact_form" | "testimonial_form";
}) {
  const email = params.email?.trim().toLowerCase();
  if (!email || !email.includes("@")) return;

  const setProps: Record<string, string> = { email };
  if (params.name?.trim()) setProps.name = params.name.trim();
  if (params.role?.trim()) setProps.role = params.role.trim();
  if (params.company?.trim()) setProps.company = params.company.trim();

  withLoadedPostHog((posthog) => {
    const currentId = posthog.get_distinct_id();
    const targetId = currentId?.startsWith("invite:") ? currentId : email;

    posthog.identify(targetId, setProps, {
      first_identified_source: params.source,
    });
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
  kind?: ProjectLinkKind;
}) {
  captureEvent("project_live_clicked", {
    ...(params.kind ? { link_kind: params.kind } : {}),
    ...(params.title ? { title: params.title } : {}),
    ...(params.slug ? { slug: params.slug } : {}),
  });
}

export function trackDemoVideoPlayed(slug?: string | null) {
  captureEvent("demo_video_played", slug ? { slug } : {});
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
