"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

export type TestimonialProjectRef = {
  _id: string;
  title?: string | null;
  slug?: { current?: string | null } | null;
};

export type TestimonialItem = {
  _id: string;
  name?: string | null;
  role?: string | null;
  company?: string | null;
  quote?: string | null;
  avatar?: SanityImageSource | null;
  project?: TestimonialProjectRef | null;
  projects?: (TestimonialProjectRef | null)[] | null;
};

export function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function getNormalizedProjects(
  testimonial: TestimonialItem
): TestimonialProjectRef[] {
  const map = new Map<string, TestimonialProjectRef>();

  for (const p of testimonial.projects ?? []) {
    if (p?._id && p.title) map.set(p._id, p);
  }
  if (testimonial.project?._id && testimonial.project.title) {
    map.set(testimonial.project._id, testimonial.project);
  }

  return Array.from(map.values());
}

export function TestimonialCard({
  testimonial,
  index,
  onReadMore,
}: {
  testimonial: TestimonialItem;
  index: number;
  onReadMore?: (testimonial: TestimonialItem) => void;
}) {
  const avatarUrl = testimonial.avatar
    ? urlFor(testimonial.avatar).width(160).height(160).url()
    : null;

  const linkedProjects = getNormalizedProjects(testimonial);
  const visibleProjects = linkedProjects.slice(0, 2);
  const extraProjectCount = Math.max(0, linkedProjects.length - 2);
  const isLongQuote = (testimonial.quote?.length || 0) > 175;
  const hasMoreContent = isLongQuote || extraProjectCount > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      viewport={{ once: true }}
      className="group relative flex h-full min-h-[290px] flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-8 backdrop-blur-2xl shadow-2xl transition-all duration-300 hover:border-blue-400/30 hover:bg-white/[0.05]"
    >
      <div>
        <div className="mb-4 flex items-start justify-between gap-2">
          <span
            aria-hidden="true"
            className="text-4xl font-serif leading-none text-blue-400/50"
          >
            &ldquo;
          </span>

          {visibleProjects.length > 0 && (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {visibleProjects.map((proj) =>
                proj.slug?.current ? (
                  <Link
                    key={proj._id}
                    href={`/projects/${proj.slug.current}`}
                    className="inline-flex items-center gap-1 rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-300 hover:bg-blue-500/20 transition-colors"
                  >
                    <span className="truncate max-w-[110px]">{proj.title}</span>
                    <ArrowUpRightIcon className="h-3 w-3 shrink-0" />
                  </Link>
                ) : null
              )}
              {extraProjectCount > 0 && (
                <button
                  type="button"
                  onClick={() => onReadMore?.(testimonial)}
                  className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  +{extraProjectCount}
                </button>
              )}
            </div>
          )}
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-white/80 line-clamp-4">
          {testimonial.quote}
        </p>

        {hasMoreContent && onReadMore && (
          <button
            type="button"
            onClick={() => onReadMore(testimonial)}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
          >
            <span>Read full review →</span>
          </button>
        )}
      </div>

      <div className="mt-6 flex items-center gap-3.5 pt-4 border-t border-white/5">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={testimonial.name || "Client avatar"}
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/15"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600/20 border border-blue-400/30 text-xs font-bold text-blue-300">
            {getInitials(testimonial.name)}
          </div>
        )}

        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {testimonial.name}
          </p>
          <p className="text-xs text-white/50 truncate">
            {[testimonial.role, testimonial.company].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
