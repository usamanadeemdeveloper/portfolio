import { Resend } from "resend";
import { getWriteClient } from "@/sanity/lib/writeClient";
import { createModerationToken } from "./moderationToken";
import { buildReviewEmailHtml } from "./emailTemplate";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_AVATAR_BYTES = 4 * 1024 * 1024; // 4 MB

export type SubmitTestimonialInput = {
  name: string;
  role: string;
  company?: string;
  email?: string;
  projectIds?: string[];
  quote: string;
  website?: string;
  avatarFile?: File | null;
};

export type SubmitTestimonialResult =
  | { ok: true; message: string }
  | { ok: false; status: number; error: string };

export async function submitTestimonial(
  input: SubmitTestimonialInput,
  origin: string
): Promise<SubmitTestimonialResult> {
  if (input.website && input.website.trim().length > 0) {
    return {
      ok: true,
      message: "Thank you! Your review has been sent for approval.",
    };
  }

  const name = input.name.trim();
  const role = input.role.trim();
  const company = input.company?.trim() || "";
  const email = input.email?.trim() || "";
  const quote = input.quote.trim();

  const rawProjectIds = Array.from(
    new Set(
      (input.projectIds ?? [])
        .map((id) => id.trim())
        .filter((id) => id.length > 0)
    )
  ).slice(0, 10);

  if (name.length < 2 || name.length > 80) {
    return {
      ok: false,
      status: 400,
      error: "Please enter your name (2–80 characters).",
    };
  }

  if (role.length < 2 || role.length > 100) {
    return {
      ok: false,
      status: 400,
      error: "Please enter your role or title (2–100 characters).",
    };
  }

  if (quote.length < 20 || quote.length > 800) {
    return {
      ok: false,
      status: 400,
      error: "Please write a testimonial between 20 and 800 characters.",
    };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      status: 400,
      error: "Please provide a valid email address.",
    };
  }

  const avatarFile = input.avatarFile;
  if (avatarFile && avatarFile.size > 0) {
    if (!ALLOWED_IMAGE_TYPES.has(avatarFile.type.toLowerCase())) {
      return {
        ok: false,
        status: 400,
        error: "Please upload a JPG, PNG, or WebP image.",
      };
    }
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return {
        ok: false,
        status: 400,
        error: "Profile photo must be 4 MB or smaller.",
      };
    }
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!resendApiKey || !adminEmail) {
    return {
      ok: false,
      status: 503,
      error:
        "Review notifications are not configured yet (missing RESEND_API_KEY or ADMIN_EMAIL).",
    };
  }

  const writeClient = getWriteClient();

  let matchedProjects: { _id: string; title?: string }[] = [];
  if (rawProjectIds.length > 0) {
    matchedProjects = await writeClient.fetch<{ _id: string; title?: string }[]>(
      `*[_type == "projects" && _id in $ids]{ _id, title }`,
      { ids: rawProjectIds }
    );
  }

  const projectTitles = matchedProjects
    .map((p) => p.title?.trim())
    .filter((t): t is string => Boolean(t));

  let avatarAssetId: string | undefined;
  let avatarUrl: string | undefined;
  if (avatarFile && avatarFile.size > 0) {
    const buffer = Buffer.from(await avatarFile.arrayBuffer());
    const uploaded = await writeClient.assets.upload("image", buffer, {
      filename: avatarFile.name || "reviewer-avatar.jpg",
      contentType: avatarFile.type || "image/jpeg",
    });
    avatarAssetId = uploaded._id;
    avatarUrl = uploaded.url;
  }

  const createdDoc = await writeClient.create({
    _type: "testimonial",
    name,
    role,
    ...(company ? { company } : {}),
    ...(email ? { email } : {}),
    quote,
    approved: false,
    ...(avatarAssetId
      ? {
          avatar: {
            _type: "image",
            asset: {
              _type: "reference",
              _ref: avatarAssetId,
            },
          },
        }
      : {}),
    ...(matchedProjects.length > 0
      ? {
          projects: matchedProjects.map((p) => ({
            _type: "reference",
            _ref: p._id,
            _key: p._id,
          })),
        }
      : {}),
  });

  const approveToken = createModerationToken(createdDoc._id, "approve");
  const rejectToken = createModerationToken(createdDoc._id, "reject");

  const approveUrl = `${origin}/api/testimonials/moderate?token=${encodeURIComponent(approveToken)}`;
  const rejectUrl = `${origin}/api/testimonials/moderate?token=${encodeURIComponent(rejectToken)}`;
  const studioUrl = `${origin}/studio`;

  const resend = new Resend(resendApiKey);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "Portfolio Reviews <onboarding@resend.dev>";

  const { error: sendError } = await resend.emails.send({
    from: fromEmail,
    to: [adminEmail],
    subject: `New Testimonial from ${name} — Approval Needed`,
    html: buildReviewEmailHtml({
      reviewerName: name,
      role,
      company: company || undefined,
      email: email || undefined,
      projectTitles,
      avatarUrl,
      quote,
      approveUrl,
      rejectUrl,
      studioUrl,
    }),
  });

  if (sendError) {
    console.error("Resend email error:", sendError);
    return {
      ok: false,
      status: 502,
      error:
        "Your review was saved, but the notification email could not be sent.",
    };
  }

  return {
    ok: true,
    message:
      "Thank you! Your testimonial has been sent to Usama for approval.",
  };
}
