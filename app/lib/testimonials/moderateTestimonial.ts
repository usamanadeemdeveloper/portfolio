import { revalidateTag } from "next/cache";
import { getWriteClient } from "@/sanity/lib/writeClient";
import { verifyModerationToken } from "./moderationToken";

export type ModerateTestimonialResult = {
  status: number;
  title: string;
  message: string;
  variant: "success" | "danger" | "error";
};

export async function moderateTestimonial(
  token: string | null
): Promise<ModerateTestimonialResult> {
  if (!token) {
    return {
      status: 400,
      title: "Missing Moderation Token",
      message: "No verification token was provided in this link.",
      variant: "error",
    };
  }

  const payload = verifyModerationToken(token);
  if (!payload) {
    return {
      status: 400,
      title: "Invalid or Expired Link",
      message:
        "This moderation link is invalid or has expired. You can still manage testimonials in Sanity Studio.",
      variant: "error",
    };
  }

  const writeClient = getWriteClient();
  const existing = await writeClient.fetch<{
    _id: string;
    name?: string;
    approved?: boolean;
  } | null>(`*[_type == "testimonial" && _id == $id][0]{ _id, name, approved }`, {
    id: payload.id,
  });

  if (!existing) {
    return {
      status: 404,
      title: "Testimonial Not Found",
      message: "This testimonial may have already been deleted or removed.",
      variant: "error",
    };
  }

  if (payload.action === "approve") {
    await writeClient.patch(payload.id).set({ approved: true }).commit();
    revalidateTag("testimonial", "max");

    return {
      status: 200,
      title: "Testimonial Approved & Published",
      message: `${existing.name || "The reviewer"}'s testimonial is now live on your portfolio.`,
      variant: "success",
    };
  }

  await writeClient.delete(payload.id);
  revalidateTag("testimonial", "max");

  return {
    status: 200,
    title: "Testimonial Rejected & Removed",
    message: `${existing.name || "The"} submission has been permanently deleted.`,
    variant: "danger",
  };
}
