export type ContactPrefillPayload = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

export type AgentAction =
  | {
      type: "filter_projects_by_tech";
      payload: { tech: string };
    }
  | {
      type: "scroll_to_section";
      payload: {
        section:
          | "hero"
          | "about"
          | "experience"
          | "skills"
          | "projects"
          | "testimonials"
          | "contact";
      };
    }
  | {
      type: "open_review_form";
      payload: {
        name?: string;
        role?: string;
        company?: string;
        projectTitles?: string[];
        quote?: string;
      };
    }
  | {
      type: "prefill_contact_form";
      payload: ContactPrefillPayload;
    }
  | {
      type: "download_case_study_pdf";
      payload: { slug?: string };
    };

export const OPEN_CONTACT_PREFILL_EVENT = "portfolio:prefill-contact-form";
const CONTACT_STORAGE_KEY = "portfolio_contact_prefill";

export function dispatchPrefillContactForm(
  payload: ContactPrefillPayload
): void {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }

  window.dispatchEvent(
    new CustomEvent<ContactPrefillPayload>(OPEN_CONTACT_PREFILL_EVENT, {
      detail: payload,
    })
  );
}

export function consumeStoredContactPrefill(): ContactPrefillPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(CONTACT_STORAGE_KEY);
    return JSON.parse(raw) as ContactPrefillPayload;
  } catch {
    return null;
  }
}
