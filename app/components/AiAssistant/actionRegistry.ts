import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  EnvelopeIcon,
  FunnelIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import {
  dispatchPrefillContactForm,
  type AgentAction,
} from "@/app/lib/ai/agentBridge";
import { dispatchOpenReviewModal } from "@/app/lib/testimonials/reviewBridge";
import { trackCaseStudyPdfDownloaded } from "@/app/lib/analytics";

export type ActionMeta = {
  title: string;
  buttonLabel: string;
  Icon: typeof SparklesIcon;
};

export type ActionExecutionContext = {
  setSelectedTech: (tech: string | null) => void;
  onCloseDrawer: () => void;
  navigateToSection: (sectionId: string) => void;
};

type ActionHandler<T extends AgentAction["type"]> = {
  getMeta: (
    payload: Extract<AgentAction, { type: T }>["payload"]
  ) => ActionMeta;
  execute: (
    payload: Extract<AgentAction, { type: T }>["payload"],
    ctx: ActionExecutionContext
  ) => void;
};

type ActionRegistry = {
  [K in AgentAction["type"]]: ActionHandler<K>;
};

const ACTION_REGISTRY: ActionRegistry = {
  filter_projects_by_tech: {
    getMeta: (payload) => ({
      title: `Filter by ${payload.tech}`,
      buttonLabel: `Show ${payload.tech} Projects & Roles`,
      Icon: FunnelIcon,
    }),
    execute: (payload, ctx) => {
      ctx.setSelectedTech(payload.tech);
      ctx.onCloseDrawer();
      ctx.navigateToSection("projects");
    },
  },
  scroll_to_section: {
    getMeta: (payload) => ({
      title: `Navigate to ${payload.section}`,
      buttonLabel: `Jump to ${payload.section.charAt(0).toUpperCase() + payload.section.slice(1)}`,
      Icon: ArrowRightIcon,
    }),
    execute: (payload, ctx) => {
      ctx.onCloseDrawer();
      ctx.navigateToSection(payload.section);
    },
  },
  open_review_form: {
    getMeta: () => ({
      title: "Review Draft Ready",
      buttonLabel: "Open in Review Form",
      Icon: SparklesIcon,
    }),
    execute: (payload, ctx) => {
      dispatchOpenReviewModal({ ...payload, fromAi: true });
      ctx.onCloseDrawer();
      ctx.navigateToSection("testimonials");
    },
  },
  prefill_contact_form: {
    getMeta: () => ({
      title: "Project Brief Ready",
      buttonLabel: "Load into Contact Form",
      Icon: EnvelopeIcon,
    }),
    execute: (payload, ctx) => {
      dispatchPrefillContactForm(payload);
      ctx.onCloseDrawer();
      ctx.navigateToSection("contact");
    },
  },
  download_case_study_pdf: {
    getMeta: (payload) => ({
      title: payload.slug ? "Project Case Study PDF" : "Full Portfolio PDF",
      buttonLabel: "Download Case Study PDF",
      Icon: ArrowDownTrayIcon,
    }),
    execute: (payload) => {
      const slug = payload.slug?.trim();
      trackCaseStudyPdfDownloaded({
        scope: slug ? "single" : "full",
        slug: slug || undefined,
      });
      const href = slug
        ? `/api/case-study?slug=${encodeURIComponent(slug)}&download=1`
        : "/api/case-study?download=1";
      window.open(href, "_blank", "noopener,noreferrer");
    },
  },
};

export function getAgentActionMeta(action: AgentAction): ActionMeta {
  const handler = ACTION_REGISTRY[action.type] as ActionHandler<
    typeof action.type
  >;
  return handler.getMeta(action.payload);
}

export function executeAgentAction(
  action: AgentAction,
  ctx: ActionExecutionContext
): void {
  const handler = ACTION_REGISTRY[action.type] as ActionHandler<
    typeof action.type
  >;
  handler.execute(action.payload, ctx);
}
