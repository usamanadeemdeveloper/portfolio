export type ReviewPrefillPayload = {
  name?: string;
  role?: string;
  company?: string;
  projectTitle?: string;
  projectTitles?: string[];
  projectId?: string;
  projectIds?: string[];
  quote?: string;
  fromAi?: boolean;
};

export const OPEN_REVIEW_MODAL_EVENT = "portfolio:open-review-modal";
export const OPEN_AI_DRAWER_EVENT = "portfolio:open-ai-drawer";
const STORAGE_KEY = "portfolio_review_prefill";

export function dispatchOpenReviewModal(payload?: ReviewPrefillPayload): void {
  if (typeof window === "undefined") return;

  if (payload) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  window.dispatchEvent(
    new CustomEvent<ReviewPrefillPayload | undefined>(OPEN_REVIEW_MODAL_EVENT, {
      detail: payload,
    })
  );
}

export function consumeStoredReviewPrefill(): ReviewPrefillPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(STORAGE_KEY);
    return JSON.parse(raw) as ReviewPrefillPayload;
  } catch {
    return null;
  }
}

export function dispatchOpenAiDrawer(initialPrompt?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ initialPrompt?: string }>(OPEN_AI_DRAWER_EVENT, {
      detail: { initialPrompt },
    })
  );
}
