import { Resend } from "resend";
import { buildContactEmailHtml } from "./emailTemplate";
import { isReservedOwnerEmail } from "./reservedEmails";
import getPageInfo from "@/sanity/lib/getPageInfo";

export type SubmitContactInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
};

export type SubmitContactResult =
  | { ok: true; message: string }
  | { ok: false; status: number; error: string };

export async function submitContact(
  input: SubmitContactInput
): Promise<SubmitContactResult> {
  if (input.website && input.website.trim().length > 0) {
    return { ok: true, message: "Your message has been sent!" };
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 80) {
    return {
      ok: false,
      status: 400,
      error: "Please enter your name (2-80 characters).",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      status: 400,
      error: "Please enter a valid email address.",
    };
  }

  if (subject.length < 2 || subject.length > 140) {
    return {
      ok: false,
      status: 400,
      error: "Please enter a subject (2-140 characters).",
    };
  }

  if (message.length < 10 || message.length > 2500) {
    return {
      ok: false,
      status: 400,
      error: "Please write a message between 10 and 2500 characters.",
    };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!resendApiKey || !adminEmail) {
    return {
      ok: false,
      status: 503,
      error:
        "Contact email delivery is not configured yet (missing RESEND_API_KEY or ADMIN_EMAIL).",
    };
  }

  const pageInfo = await getPageInfo().catch(() => null);
  if (isReservedOwnerEmail(email, adminEmail, pageInfo?.email)) {
    return {
      ok: false,
      status: 400,
      error: "Please enter your own email address rather than the portfolio owner's email.",
    };
  }

  const resend = new Resend(resendApiKey);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "Portfolio Contact <onboarding@resend.dev>";

  const { error: sendError } = await resend.emails.send({
    from: fromEmail,
    to: [adminEmail],
    replyTo: email,
    subject: `[Portfolio] ${subject}`,
    html: buildContactEmailHtml({
      senderName: name,
      senderEmail: email,
      subject,
      message,
    }),
  });

  if (sendError) {
    console.error("Resend contact error:", sendError);
    return {
      ok: false,
      status: 502,
      error: "Could not send your message right now. Please try again or copy the email directly.",
    };
  }

  return {
    ok: true,
    message: "Message dispatched! Usama will get back to you soon.",
  };
}
