export type ProjectShortcut = {
  title: string;
  slug: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type PreferredLanguage = "auto" | "en" | "ur" | "roman-ur" | "ar";

export const LANGUAGE_OPTIONS: {
  id: PreferredLanguage;
  label: string;
  speechLang: string;
  whisperLang?: string;
}[] = [
  { id: "auto", label: "Auto", speechLang: "en-US" },
  { id: "en", label: "EN", speechLang: "en-US", whisperLang: "en" },
  { id: "ur", label: "اردو", speechLang: "ur-PK", whisperLang: "ur" },
  { id: "roman-ur", label: "Roman", speechLang: "en-PK" },
  { id: "ar", label: "AR", speechLang: "ar-SA", whisperLang: "ar" },
];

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
