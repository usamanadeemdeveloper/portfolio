"use client";

import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  consumeStoredContactPrefill,
  OPEN_CONTACT_PREFILL_EVENT,
  type ContactPrefillPayload,
} from "@/app/lib/ai/agentBridge";
import { isReservedOwnerEmail } from "@/app/lib/contact/reservedEmails";
import {
  identifyVisitor,
  trackContactFormSubmitted,
} from "@/app/lib/analytics";

export type ContactFormInputs = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

export function useContactForm(ownerEmail?: string | null) {
  const { register, handleSubmit, reset, setValue } =
    useForm<ContactFormInputs>();
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [prefilledByAi, setPrefilledByAi] = useState(false);

  useEffect(() => {
    const applyPrefill = (payload: ContactPrefillPayload) => {
      const incomingEmail = payload.email?.trim();
      const isOwnerEmail = isReservedOwnerEmail(incomingEmail, ownerEmail);

      if (payload.name) setValue("name", payload.name);
      if (incomingEmail && !isOwnerEmail) setValue("email", incomingEmail);
      if (payload.subject) setValue("subject", payload.subject);
      if (payload.message) setValue("message", payload.message);
      setPrefilledByAi(true);
      setSentMessage(null);
      setSendError(null);
    };

    const stored = consumeStoredContactPrefill();
    if (stored) {
      queueMicrotask(() => applyPrefill(stored));
    }

    const handlePrefillEvent = (e: Event) => {
      const custom = e as CustomEvent<ContactPrefillPayload | undefined>;
      if (custom.detail) applyPrefill(custom.detail);
    };

    window.addEventListener(OPEN_CONTACT_PREFILL_EVENT, handlePrefillEvent);
    return () =>
      window.removeEventListener(
        OPEN_CONTACT_PREFILL_EVENT,
        handlePrefillEvent
      );
  }, [setValue, ownerEmail]);

  const onSubmit: SubmitHandler<ContactFormInputs> = async (formData) => {
    if (isSending) return;
    setSendError(null);
    setSentMessage(null);

    if (isReservedOwnerEmail(formData.email, ownerEmail)) {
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

      identifyVisitor({
        email: formData.email,
        name: formData.name,
        source: "contact_form",
      });
      trackContactFormSubmitted({ prefilledByAi });

      setSentMessage(
        data.message || "Message dispatched! Usama will get back to you soon."
      );
      reset();
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsSending(false);
    }
  };

  return {
    register,
    handleSubmit,
    onSubmit,
    isSending,
    sendError,
    sentMessage,
    prefilledByAi,
  };
}
