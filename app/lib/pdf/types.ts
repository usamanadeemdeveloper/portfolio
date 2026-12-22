import type { ProjectLink } from "@/app/lib/projectLink";

export type PdfBlock =
  | { type: "heading"; text: string }
  | { type: "bullet"; text: string }
  | { type: "paragraph"; text: string };

export interface CaseStudyProject {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  link: ProjectLink;
  coreTech?: string | null;
  year?: number | null;
  platform?: string | null;
  imageUrls: string[];
  technologies: string[];
  qrDataUrl?: string;
  qrTargetUrl: string;
}

export interface CaseStudyExperience {
  _id: string;
  jobTitle: string;
  companyName: string;
  dateStarted?: string | null;
  dateEnded?: string | null;
  isCurrentlyWorkingHere?: boolean | null;
}

export interface CaseStudyData {
  name: string;
  role: string;
  backgroundInformation: string;
  availability?: string | null;
  experienceYears?: string | null;
  experienceLabel?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  contactQuote?: string | null;
  responseTime?: string | null;
  siteUrl: string;
  portfolioQrDataUrl?: string;
  skills: string[];
  experiences: CaseStudyExperience[];
  socials: { title: string; url: string }[];
  projects: CaseStudyProject[];
}
