export type ProjectShortcut = {
  title: string;
  slug: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AiAssistantDrawerProps = {
  ownerName: string;
  projects: ProjectShortcut[];
};

export const SECTION_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Contact", href: "/#contact" },
];
