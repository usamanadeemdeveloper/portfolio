import { DocumentTextIcon } from "@sanity/icons";
import { defineArrayMember, defineType } from "sanity";

export const projects = defineType({
  name: "projects",
  title: "Projects",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    {
      name: "title",
      title: "Project Title",
      type: "string",
    },

    {
      name: "slug",
      title: "Slug",
      type: "slug",
    },

    {
      name: "images",
      title: "Project Images",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
        }),
      ],
    },

    {
      name: "demoVideo",
      title: "Demo Video",
      type: "file",
      description:
        "Optional MP4. It appears at the top of the case study, and the project card shows that a video is available.",
      options: { accept: "video/mp4" },
      fields: [
        {
          name: "poster",
          title: "Cover Image",
          type: "image",
          description: "Shown before the video plays. The first project image is used when empty.",
        },
        {
          name: "durationSeconds",
          title: "Length in Seconds",
          type: "number",
        },
        {
          name: "note",
          title: "Note",
          type: "string",
          description: "Optional line under the video, e.g. how it was recorded.",
        },
      ],
    },

    {
      name: "summary",
      title: "Project Summary",
      type: "text",
    },

    {
      name: "seoDescription",
      title: "SEO Description",
      type: "string",
      description: "Plain text only, no markdown. Used for Google and social previews. Keep it under 160 characters.",
    },

    {
      name: "technologies",
      title: "Technologies Used",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: { type: "skill" },
        }),
      ],
    },

    {
      name: "linkToBuild",
      title: "Link to Build",
      type: "url",
      description:
        "The live site, GitHub or Agensi link. The button text adapts to it. Leave empty for private projects.",
    },

    {
      name: "status",
      title: "Project Status",
      type: "string",
      description:
        "Paused and Private hide the link and show a badge instead. Switch back to Live and the button returns.",
      options: {
        list: [
          { title: "Live: the link works", value: "live" },
          { title: "Paused: demo is offline for now", value: "paused" },
          { title: "Private: no public link", value: "private" },
        ],
        layout: "radio",
      },
      initialValue: "live",
    },

    {
      name: "featuredOrder",
      title: "Display Order",
      type: "number",
      description:
        "Lower numbers come first. Projects without a number follow, newest first.",
    },

    {
      name: "associatedWith",
      title: "Associated With",
      type: "reference",
      to: [{ type: "experience" }],
      description:
        "The company this project belongs to. Shows its logo and name on the card and the project page. Leave empty to hide it.",
    },

    {
      name: "coreTech",
      title: "Core Tech",
      type: "string",
    },

    {
      name: "year",
      title: "Year",
      type: "number",
    },

    {
      name: "platform",
      title: "Platform",
      type: "string",
    },

    {
      name: "impactMetrics",
      title: "Impact & Outcome Metrics",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description:
        "Short measurable outcomes, e.g. '40% faster load time' or '10k+ monthly active users'.",
    },
  ]
});
