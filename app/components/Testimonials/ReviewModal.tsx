"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircleIcon,
  SparklesIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ProjectSelect } from "./ProjectSelect";
import { AvatarUploadField } from "./AvatarUploadField";
import {
  dispatchOpenAiDrawer,
  ReviewPrefillPayload,
} from "@/app/lib/testimonials/reviewBridge";

export type ReviewProjectOption = {
  _id: string;
  title?: string | null;
};

type ReviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projects: ReviewProjectOption[];
  prefill?: ReviewPrefillPayload | null;
};

export function ReviewModal({
  isOpen,
  onClose,
  projects,
  prefill,
}: ReviewModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [projectIds, setProjectIds] = useState<string[]>([]);
  const [quote, setQuote] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [website, setWebsite] = useState("");
  const [fromAi, setFromAi] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (prefill) {
      if (prefill.name) setName(prefill.name);
      if (prefill.role) setRole(prefill.role);
      if (prefill.company) setCompany(prefill.company);
      if (prefill.quote) setQuote(prefill.quote);
      setFromAi(Boolean(prefill.fromAi));

      if (Array.isArray(prefill.projectIds) && prefill.projectIds.length > 0) {
        setProjectIds(prefill.projectIds);
      } else if (prefill.projectId) {
        setProjectIds([prefill.projectId]);
      } else {
        const requestedTitles = [
          ...(Array.isArray(prefill.projectTitles) ? prefill.projectTitles : []),
          ...(prefill.projectTitle ? [prefill.projectTitle] : []),
        ]
          .map((t) => t.toLowerCase().trim())
          .filter(Boolean);

        if (requestedTitles.length > 0) {
          const matchedIds = projects
            .filter((p) => {
              const title = p.title?.toLowerCase() || "";
              return requestedTitles.some(
                (needle) =>
                  title === needle ||
                  title.includes(needle) ||
                  needle.includes(title)
              );
            })
            .map((p) => p._id);
          if (matchedIds.length > 0) setProjectIds(matchedIds);
        }
      }
    }

    setError(null);
    setSubmittedMessage(null);
  }, [isOpen, prefill, projects]);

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

  function handleAskAiHelp() {
    onClose();
    dispatchOpenAiDrawer(
      "Help me write a testimonial for Usama. Ask me a few quick questions and put the draft into the review form."
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Leave a Testimonial"
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#070E1E]/95 p-6 sm:p-8 text-foreground shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-blue-400 mb-1">
                  Share Feedback
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Leave a Testimonial
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {submittedMessage ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/30">
                  <CheckCircleIcon className="h-8 w-8 text-emerald-400" />
                </div>
                <h4 className="text-lg font-semibold text-white">
                  Review Sent for Approval
                </h4>
                <p className="text-sm text-white/70 leading-relaxed max-w-sm mx-auto">
                  {submittedMessage}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {fromAi ? (
                  <div className="flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-3.5 py-2.5 text-xs text-blue-200">
                    <SparklesIcon className="h-4 w-4 shrink-0 text-blue-400" />
                    <span>
                      Drafted with Ask Usama AI — feel free to edit anything
                      before submitting.
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleAskAiHelp}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-blue-400/25 bg-blue-500/5 px-3.5 py-2.5 text-xs text-blue-200 hover:bg-blue-500/15 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <SparklesIcon className="h-4 w-4 text-blue-400" />
                      <span>
                        Short on time? Let <strong>Ask Usama AI</strong> draft
                        it for you
                      </span>
                    </span>
                    <span className="font-semibold text-blue-400">Try AI →</span>
                  </button>
                )}

                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-medium text-white/75 mb-1.5"
                    >
                      Your Name <span className="text-blue-400">*</span>
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-role"
                      className="block text-xs font-medium text-white/75 mb-1.5"
                    >
                      Role / Title <span className="text-blue-400">*</span>
                    </label>
                    <input
                      id="review-role"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Product Manager"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="review-company"
                      className="block text-xs font-medium text-white/75 mb-1.5"
                    >
                      Company / Team
                    </label>
                    <input
                      id="review-company"
                      type="text"
                      maxLength={100}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Acme Studio"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-email"
                      className="block text-xs font-medium text-white/75 mb-1.5"
                    >
                      Email{" "}
                      <span className="text-white/40 font-normal">
                        (private)
                      </span>
                    </label>
                    <input
                      id="review-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>
                </div>

                {projects.length > 0 && (
                  <div>
                    <label
                      htmlFor="review-project"
                      className="block text-xs font-medium text-white/75 mb-1.5"
                    >
                      Related Projects{" "}
                      <span className="text-white/40 font-normal">
                        (optional, select one or more)
                      </span>
                    </label>
                    <ProjectSelect
                      id="review-project"
                      selectedIds={projectIds}
                      onChange={setProjectIds}
                      projects={projects}
                    />
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="review-quote"
                      className="block text-xs font-medium text-white/75"
                    >
                      Your Testimonial <span className="text-blue-400">*</span>
                    </label>
                    <span className="text-[11px] text-white/40">
                      {quote.length}/800
                    </span>
                  </div>
                  <textarea
                    id="review-quote"
                    required
                    minLength={20}
                    maxLength={800}
                    rows={4}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="What was it like working together? What impact or quality stood out?"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder-white/35 outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15 resize-y"
                  />
                </div>

                <AvatarUploadField
                  file={avatarFile}
                  onChange={setAvatarFile}
                />

                {error && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-white/70 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isSubmitting ? "Submitting..." : "Submit for Approval"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
