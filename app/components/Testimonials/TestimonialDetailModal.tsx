"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { urlFor } from "@/sanity/lib/image";
import {
  getInitials,
  getNormalizedProjects,
  type TestimonialItem,
} from "./TestimonialCard";

type TestimonialDetailModalProps = {
  testimonial: TestimonialItem | null;
  onClose: () => void;
};

export function TestimonialDetailModal({
  testimonial,
  onClose,
}: TestimonialDetailModalProps) {
  useEffect(() => {
    if (!testimonial) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [testimonial, onClose]);

  const avatarUrl = testimonial?.avatar
    ? urlFor(testimonial.avatar).width(160).height(160).url()
    : null;
  const linkedProjects = testimonial ? getNormalizedProjects(testimonial) : [];

  return (
    <AnimatePresence>
      {testimonial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Full testimonial from ${testimonial.name || "Reviewer"}`}
            className="relative z-10 w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#070E1E]/95 p-7 sm:p-9 text-foreground shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <span
                aria-hidden="true"
                className="text-5xl font-serif leading-none text-blue-400/60"
              >
                &ldquo;
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close full review"
                className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {linkedProjects.length > 0 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {linkedProjects.map((proj) =>
                  proj.slug?.current ? (
                    <Link
                      key={proj._id}
                      href={`/projects/${proj.slug.current}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300 hover:bg-blue-500/20 transition-colors"
                    >
                      <span>{proj.title}</span>
                      <ArrowUpRightIcon className="h-3 w-3 shrink-0" />
                    </Link>
                  ) : null
                )}
              </div>
            )}

            <p className="text-base sm:text-lg leading-relaxed text-white/90 whitespace-pre-line mb-8">
              {testimonial.quote}
            </p>

            <div className="flex items-center gap-3.5 pt-5 border-t border-white/10">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={testimonial.name || "Client avatar"}
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600/20 border border-blue-400/30 text-xs font-bold text-blue-300">
                  {getInitials(testimonial.name)}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-base font-semibold text-white">
                  {testimonial.name}
                </p>
                <p className="text-xs text-white/55">
                  {[testimonial.role, testimonial.company]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
