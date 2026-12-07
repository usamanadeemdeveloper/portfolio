import { SparklesIcon } from "@sanity/icons";
import { defineArrayMember, defineType } from "sanity";

export const agentProfile = defineType({
  name: "agentProfile",
  title: "AI Agent Knowledge Base",
  type: "document",
  icon: SparklesIcon,
  fields: [
    {
      name: "title",
      title: "Profile Label",
      type: "string",
      initialValue: "Usama AI Knowledge Base",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "preferencesNotes",
      title: "Personal & Engineering Preferences (Freeform)",
      type: "text",
      rows: 10,
      description:
        "Write anything you want Ask Usama AI to know—favorite frontend/backend/AI tools, hobbies, favorite food, work style, values, or fun facts. Studio-only (never shown directly on the public UI).",
    },
    {
      name: "customFaqs",
      title: "Custom Q&A (Optional)",
      type: "array",
      description:
        "Optional specific question-and-answer pairs for the AI.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            {
              name: "category",
              title: "Category",
              type: "string",
              description: "e.g. Engineering, Personal, Career, Availability",
            },
            {
              name: "question",
              title: "Question / Topic",
              type: "string",
              validation: (Rule) => Rule.required(),
            },
            {
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {
              title: "question",
              subtitle: "category",
            },
          },
        }),
      ],
    },
  ],
});
