"use client";

import { useEffect, useState } from "react";
import type { ReviewPrefillPayload } from "@/app/lib/testimonials/reviewBridge";
import { isReservedOwnerEmail } from "@/app/lib/contact/reservedEmails";
import {
  identifyVisitor,
  trackTestimonialSubmitted,
} from "@/app/lib/analytics";

export type ReviewProjectOption = {
  _id: string;
  title?: string | null;
};

function resolveInitialProjectIds(
  projects: ReviewProjectOption[],
  prefill?: ReviewPrefillPayload | null
): string[] {
  if (!prefill) return [];
  if (Array.isArray(prefill.projectIds) && prefill.projectIds.length > 0) {
    return prefill.projectIds;
  }
  if (prefill.projectId) {
    return [prefill.projectId];
  }

  const requestedTitles = [
    ...(Array.isArray(prefill.projectTitles) ? prefill.projectTitles : []),
    ...(prefill.projectTitle ? [prefill.projectTitle] : []),
  ]
    .map((t) => t.toLowerCase().trim())
    .filter(Boolean);

  if (requestedTitles.length === 0) return [];

  return projects
    .filter((p) => {
      const title = p.title?.toLowerCase() || "";
      return requestedTitles.some(
        (needle) =>
          title === needle || title.includes(needle) || needle.includes(title)
      );
    })
    .map((p) => p._id);
}

export function useTestimonialForm(
  isOpen: boolean,
  onClose: () => void,
  projects: ReviewProjectOption[],
  prefill?: ReviewPrefillPayload | null
) {
  const [name, setName] = useState(prefill?.name ?? "");
  const [role, setRole] = useState(prefill?.role ?? "");
  const [company, setCompany] = useState(prefill?.company ?? "");
  const [email, setEmail] = useState("");
  const [projectIds, setProjectIds] = useState<string[]>(() =>
    resolveInitialProjectIds(projects, prefill)
  );
  const [quote, setQuote] = useState(prefill?.quote ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [website, setWebsite] = useState("");
  const [fromAi, setFromAi] = useState(Boolean(prefill?.fromAi));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("role", role);
      formData.append("company", company);
      formData.append("email", email);
      for (const id of projectIds) {
        formData.append("projectIds", id);
      }
      formData.append("quote", quote);
      formData.append("website", website);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await fetch("/api/testimonials", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.error || "Could not submit your testimonial. Please try again."
        );
      }

      if (email.trim() && !isReservedOwnerEmail(email)) {
        identifyVisitor({
          email,
          name,
          role,
          company,
          source: "testimonial_form",
        });
      }
      trackTestimonialSubmitted({
        projectCount: projectIds.length,
        fromAi,
      });

      setSubmittedMessage(
        data.message ||
          "Thank you! Your testimonial has been sent to Usama for approval."
      );
      setName("");
      setRole("");
      setCompany("");
      setEmail("");
      setProjectIds([]);
      setQuote("");
      setAvatarFile(null);
      setFromAi(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    name,
    setName,
    role,
    setRole,
    company,
    setCompany,
    email,
    setEmail,
    projectIds,
    setProjectIds,
    quote,
    setQuote,
    avatarFile,
    setAvatarFile,
    website,
    setWebsite,
    fromAi,
    isSubmitting,
    error,
    submittedMessage,
    handleSubmit,
  };
}
