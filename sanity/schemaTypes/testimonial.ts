import { CommentIcon } from "@sanity/icons";
import { defineType } from "sanity";

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonials",
  type: "document",
  icon: CommentIcon,
  fields: [
    {
      name: "name",
      title: "Person Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "role",
      title: "Role / Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "company",
      title: "Company",
      type: "string",
    },
    {
      name: "email",
      title: "Reviewer Email (Private)",
      type: "string",
      description: "Optional private contact email. Never displayed publicly.",
    },
    {
      name: "quote",
      title: "Testimonial Quote",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.required(),
    },
    {
      name: "avatar",
      title: "Avatar",
      type: "image",
      options: { hotspot: true },
    },
    {
      name: "projects",
      title: "Related Projects",
      type: "array",
      of: [{ type: "reference", to: [{ type: "projects" }] }],
      description: "Projects this testimonial covers (supports multiple).",
    },
    {
      name: "project",
      title: "Related Project (Legacy Single)",
      type: "reference",
      to: [{ type: "projects" }],
      hidden: true,
    },
    {
      name: "approved",
      title: "Approved for Display",
      type: "boolean",
      initialValue: false,
      description: "Only approved testimonials appear on the live portfolio.",
    },
    {
      name: "featuredOrder",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first.",
    },
  ],
  preview: {
    select: {
      title: "name",
      role: "role",
      company: "company",
      approved: "approved",
      media: "avatar",
    },
    prepare({ title, role, company, approved, media }) {
      const status = approved ? "Approved" : "Pending";
      const subtitle = [status, role, company].filter(Boolean).join(" · ");
      return {
        title: title || "Untitled Testimonial",
        subtitle,
        media,
      };
    },
  },
});
