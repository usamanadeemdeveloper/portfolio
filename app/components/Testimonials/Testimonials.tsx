"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ChatBubbleBottomCenterTextIcon,
  PlusIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { TestimonialCard, TestimonialItem } from "./TestimonialCard";
import type { ReviewProjectOption } from "./ReviewModal";

const TestimonialDetailModal = dynamic(
  () =>
    import("./TestimonialDetailModal").then((m) => m.TestimonialDetailModal),
  { ssr: false }
);
const ReviewModal = dynamic(
  () => import("./ReviewModal").then((m) => m.ReviewModal),
  { ssr: false }
);
import {
  consumeStoredReviewPrefill,
  dispatchOpenAiDrawer,
  OPEN_REVIEW_MODAL_EVENT,
  ReviewPrefillPayload,
} from "@/app/lib/testimonials/reviewBridge";

type TestimonialsProps = {
  testimonials: TestimonialItem[];
  projects?: ReviewProjectOption[];
};

export default function Testimonials({
  testimonials,
  projects = [],
}: TestimonialsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [prefill, setPrefill] = useState<ReviewPrefillPayload | null>(null);
  const [activeDetail, setActiveDetail] = useState<TestimonialItem | null>(
    null
  );

  useEffect(() => {
    let active = true;
    const stored = consumeStoredReviewPrefill();
    if (stored) {
      queueMicrotask(() => {
        if (!active) return;
        setPrefill(stored);
        setIsModalOpen(true);
      });
    }

    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<ReviewPrefillPayload | undefined>;
      if (customEvent.detail) {
        setPrefill(customEvent.detail);
      } else {
        setPrefill(null);
      }
      setIsModalOpen(true);
    };

    window.addEventListener(OPEN_REVIEW_MODAL_EVENT, handleOpen);
    return () => {
      active = false;
      window.removeEventListener(OPEN_REVIEW_MODAL_EVENT, handleOpen);
    };
  }, []);

  const hasTestimonials = Boolean(testimonials && testimonials.length > 0);

  const gridColsClass =
    testimonials.length === 1
      ? "max-w-2xl mx-auto grid-cols-1"
      : testimonials.length === 2
        ? "max-w-5xl mx-auto grid-cols-1 md:grid-cols-2"
        : "max-w-7xl mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      viewport={{ once: true }}
      className="relative flex flex-col items-center justify-center w-full py-28 px-5 sm:px-10 overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-blue-500/[0.03] rounded-full blur-[120px] -z-10" />

      <div className="mb-12 text-center w-full max-w-3xl mx-auto">
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="uppercase tracking-[0.5em] text-white/50 text-[10px] md:text-xs font-bold mb-3"
        >
          Social Proof
        </motion.p>
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40"
        >
          Client &amp; Team <span className="text-blue-500/80">Feedback</span>
        </motion.h2>

        <motion.div
          initial={{ y: 16, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => {
              setPrefill(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-blue-400/35 bg-blue-600/20 px-5 py-2.5 text-xs font-semibold text-blue-200 hover:border-blue-400/70 hover:bg-blue-600/30 transition-all cursor-pointer"
          >
            <PlusIcon className="h-4 w-4 text-blue-400" />
            <span>Leave a Review</span>
          </button>

          <button
            type="button"
            onClick={() =>
              dispatchOpenAiDrawer(
                "Help me write a testimonial for Usama. Ask me a few quick questions and put the draft into the review form."
              )
            }
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white/80 hover:border-blue-400/40 hover:bg-white/[0.08] hover:text-white transition-all cursor-pointer"
          >
            <SparklesIcon className="h-4 w-4 text-blue-400" />
            <span>Draft with AI</span>
          </button>
        </motion.div>
      </div>

      {hasTestimonials ? (
        <div className={`grid w-full gap-6 sm:gap-8 items-stretch ${gridColsClass}`}>
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={testimonial._id}
              testimonial={testimonial}
              index={index}
              onReadMore={setActiveDetail}
            />
          ))}
        </div>
      ) : (
        <div className="max-w-xl w-full mx-auto rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-10 text-center backdrop-blur-2xl">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-400/25">
            <ChatBubbleBottomCenterTextIcon className="h-6 w-6 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Worked with Usama?
          </h3>
          <p className="text-sm text-white/60 leading-relaxed">
            Share a quick note about your collaboration, or let{" "}
            <span className="text-blue-300 font-medium">Ask Usama AI</span>{" "}
            help you draft a polished testimonial in 30 seconds.
          </p>
        </div>
      )}

      <ReviewModal
        key={isModalOpen ? JSON.stringify(prefill ?? {}) : "closed"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projects={projects}
        prefill={prefill}
      />

      <TestimonialDetailModal
        testimonial={activeDetail}
        onClose={() => setActiveDetail(null)}
      />
    </motion.div>
  );
}
