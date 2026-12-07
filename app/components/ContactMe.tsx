"use client";

import { useEffect, useState } from "react";
import { GetPageInfoResult } from "@/sanity.types";
import { EnvelopeIcon, MapPinIcon, PhoneIcon } from "@heroicons/react/16/solid";
import {
  ArrowUpRightIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  consumeStoredContactPrefill,
  OPEN_CONTACT_PREFILL_EVENT,
  type ContactPrefillPayload,
} from "@/app/lib/ai/agentBridge";
import { isReservedOwnerEmail } from "@/app/lib/contact/reservedEmails";

type Inputs = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

type ContactMeProps = {
  pageInfo: GetPageInfoResult;
};

function ContactMe({ pageInfo }: ContactMeProps) {
  const { register, handleSubmit, reset, setValue } = useForm<Inputs>();
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [prefilledByAi, setPrefilledByAi] = useState(false);

  useEffect(() => {
    const applyPrefill = (payload: ContactPrefillPayload) => {
      const incomingEmail = payload.email?.trim();
      const isOwnerEmail = isReservedOwnerEmail(
        incomingEmail,
        pageInfo?.email
      );

      if (payload.name) setValue("name", payload.name);
      if (incomingEmail && !isOwnerEmail) setValue("email", incomingEmail);
      if (payload.subject) setValue("subject", payload.subject);
      if (payload.message) setValue("message", payload.message);
      setPrefilledByAi(true);
      setSentMessage(null);
      setSendError(null);
    };

    const stored = consumeStoredContactPrefill();
    if (stored) applyPrefill(stored);

    const handlePrefillEvent = (e: Event) => {
      const custom = e as CustomEvent<ContactPrefillPayload | undefined>;
      if (custom.detail) applyPrefill(custom.detail);
    };

    window.addEventListener(OPEN_CONTACT_PREFILL_EVENT, handlePrefillEvent);
    return () =>
      window.removeEventListener(OPEN_CONTACT_PREFILL_EVENT, handlePrefillEvent);
  }, [setValue, pageInfo?.email]);

  const onSubmit: SubmitHandler<Inputs> = async (formData) => {
    if (isSending) return;
    setSendError(null);
    setSentMessage(null);

    if (isReservedOwnerEmail(formData.email, pageInfo?.email)) {
      setSendError("Please enter your own email address, not Usama's.");
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.error || "Could not send your message. Please try again."
        );
      }

      setSentMessage(
        data.message || "Message dispatched! Usama will get back to you soon."
      );
      reset();
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-center items-center py-32 px-6 md:px-10 overflow-hidden">
      {/* Premium Atmospheric Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-blue-500/[0.03] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-cyan-500/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center">
        {/* Header Section */}
        <div className="text-center mb-16 md:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="uppercase tracking-[0.4em] md:tracking-[0.6em] text-white/50 text-[10px] md:text-xs font-bold mb-4"
          >
            Availability: {pageInfo?.availability}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-7xl font-bold text-gradient leading-[1.1] tracking-tight"
          >
            {`Let's build something`} <br className="hidden md:block" />
            <span className="text-blue-500/80">extraordinary</span> together.
          </motion.h2>
        </div>

        <div className="grid lg:grid-cols-5 gap-10 md:gap-16 w-full">
          {/* Contact Details Nodes */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-white/80 text-lg md:text-xl font-bold px-2">
                Direct Access
              </h3>
              {[
                {
                  icon: PhoneIcon,
                  label: "Call",
                  value: pageInfo?.phoneNumber,
                  color: "bg-blue-500",
                },
                {
                  icon: EnvelopeIcon,
                  label: "Email",
                  value: pageInfo?.email,
                  color: "bg-cyan-500",
                },
                {
                  icon: MapPinIcon,
                  label: "Location",
                  value: pageInfo?.address,
                  color: "bg-blue-600",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  viewport={{ once: true }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-transparent rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition duration-500 blur-sm" />
                  <div className="glass relative p-5 md:p-6 rounded-[1.5rem] flex items-center gap-4 md:gap-6 group-hover:border-blue-500/30 transition-all duration-500">
                    <div
                      className={`flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl ${item.color}/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-500 shadow-lg shadow-blue-500/5`}
                    >
                      <item.icon className="h-5 w-5 md:h-6 md:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] md:text-[10px] text-white/30 uppercase tracking-widest font-bold mb-0.5">
                        {item.label}
                      </p>
                      <p className="text-white/80 text-sm md:text-base font-bold break-all group-hover:text-white transition-colors">
                        {item.value}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}

              {pageInfo?.bookingUrl && (
                <motion.a
                  href={pageInfo.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.3,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  viewport={{ once: true }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative block"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/35 to-cyan-500/20 rounded-[1.5rem] opacity-70 group-hover:opacity-100 transition duration-500 blur-sm" />
                  <div className="relative p-5 md:p-6 rounded-[1.5rem] border border-blue-400/35 bg-blue-600/15 backdrop-blur-xl flex items-center justify-between gap-4 group-hover:bg-blue-600/25 group-hover:border-blue-400/60 transition-all duration-300">
                    <div className="flex items-center gap-4 md:gap-6 min-w-0">
                      <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-300 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                        <CalendarDaysIcon className="h-5 w-5 md:h-6 md:w-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] md:text-[10px] text-blue-300/80 uppercase tracking-widest font-bold mb-0.5">
                          Schedule
                        </p>
                        <p className="text-white text-sm md:text-base font-bold">
                          Book a Call
                        </p>
                      </div>
                    </div>
                    <ArrowUpRightIcon className="h-5 w-5 shrink-0 text-blue-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </motion.a>
              )}
            </div>

            {/* Social Signal */}
            <div className="glass p-6 md:p-8 rounded-[1.5rem] border-dashed border-white/5 bg-white/[0.01]">
              <p className="text-white/70 text-xs md:text-sm leading-relaxed italic">
                {pageInfo?.contactQuote}
              </p>
            </div>
          </div>

          {/* Premium Form */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true }}
            className="lg:col-span-3 glass p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl relative overflow-hidden"
          >
            {/* Subtle internal aura */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-[80px]" />

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 relative z-10"
            >
              {prefilledByAi && (
                <div className="md:col-span-2 flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-2.5 text-xs text-blue-200">
                  <SparklesIcon className="h-4 w-4 shrink-0 text-blue-400" />
                  <span>
                    Drafted with Ask Usama AI feel free to review or edit
                    before dispatching.
                  </span>
                </div>
              )}
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
              />

              <div className="space-y-2">
                <label htmlFor="name" className="sr-only">
                  Full Name
                </label>
                <input
                  id="name"
                  required
                  minLength={2}
                  maxLength={80}
                  className="w-full outline-none bg-white/[0.03] rounded-xl md:rounded-2xl border border-white/5 px-6 py-4 md:py-5 text-white placeholder-white/20 transition-all duration-300 focus:border-blue-500/50 focus:bg-white/[0.05] text-sm font-medium"
                  {...register("name")}
                  placeholder="Full Name"
                  type="text"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="sr-only">
                  Email Address
                </label>
                <input
                  id="email"
                  required
                  className="w-full outline-none bg-white/[0.03] rounded-xl md:rounded-2xl border border-white/5 px-6 py-4 md:py-5 text-white placeholder-white/20 transition-all duration-300 focus:border-blue-500/50 focus:bg-white/[0.05] text-sm font-medium"
                  {...register("email")}
                  placeholder="Email Address"
                  type="email"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label htmlFor="subject" className="sr-only">
                  Inquiry Subject
                </label>
                <input
                  id="subject"
                  required
                  minLength={2}
                  maxLength={140}
                  className="w-full outline-none bg-white/[0.03] rounded-xl md:rounded-2xl border border-white/5 px-6 py-4 md:py-5 text-white placeholder-white/20 transition-all duration-300 focus:border-blue-500/50 focus:bg-white/[0.05] text-sm font-medium"
                  {...register("subject")}
                  placeholder="Inquiry Subject"
                  type="text"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label htmlFor="message" className="sr-only">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  minLength={10}
                  maxLength={2500}
                  className="w-full outline-none bg-white/[0.03] rounded-xl md:rounded-2xl border border-white/5 px-6 py-4 md:py-5 text-white placeholder-white/20 transition-all duration-300 focus:border-blue-500/50 focus:bg-white/[0.05] resize-none text-sm font-medium"
                  {...register("message")}
                  placeholder="Briefly describe your project or inquiry..."
                  rows={5}
                />
              </div>

              {sendError && (
                <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {sendError}
                </div>
              )}

              {sentMessage && (
                <div className="md:col-span-2 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                  <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{sentMessage}</span>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSending}
                className="md:col-span-2 relative group overflow-hidden bg-blue-600 px-8 py-4 md:py-5 rounded-xl md:rounded-2xl shadow-2xl shadow-blue-900/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="relative z-10 text-white font-bold text-xs md:text-sm uppercase tracking-[0.3em]">
                  {isSending ? "Dispatching..." : "Dispatch Message"}
                </span>
              </motion.button>

              <p className="md:col-span-2 text-center text-[10px] text-white/40 font-bold uppercase tracking-widest pt-2">
                {pageInfo?.responseTime}
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default ContactMe;
