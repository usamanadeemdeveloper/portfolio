import { fetchSanityData } from "@/sanity/lib/fetchSanityData";
import getAgentProfile from "@/sanity/lib/getAgentProfile";
import {
  getProjectLink,
  type ProjectLinkKind,
} from "@/app/lib/projectLink";
import { SITE_URL } from "@/app/lib/siteConfig";

const AI_LINK_LABELS: Partial<Record<ProjectLinkKind, string>> = {
  live: "Live URL",
  code: "Source Code",
  store: "Available on Agensi",
};

function formatExperienceDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

const CONTEXT_TTL_MS = 5 * 60 * 1000;
let cachedContext: {
  ownerName: string;
  contextText: string;
  expiresAt: number;
} | null = null;

export async function buildPortfolioContext(): Promise<{
  ownerName: string;
  contextText: string;
}> {
  if (cachedContext && Date.now() < cachedContext.expiresAt) {
    return {
      ownerName: cachedContext.ownerName,
      contextText: cachedContext.contextText,
    };
  }

  const [
    { pageInfo, experiences, projects, skills, socials, testimonials },
    agentProfile,
  ] = await Promise.all([fetchSanityData(), getAgentProfile()]);

  const ownerName = pageInfo?.name || "Usama Nadeem";
  const siteUrl =
    pageInfo?.canonicalUrl?.replace(/\/$/, "") || SITE_URL;

  // Fixed deterministic section ordering to maximize Gemini Implicit Prefix Caching
  const lines: string[] = [];

  lines.push(`# Profile`);
  lines.push(`Name: ${ownerName}`);
  if (pageInfo?.role) lines.push(`Role: ${pageInfo.role}`);
  if (pageInfo?.availability)
    lines.push(`Availability: ${pageInfo.availability}`);
  if (pageInfo?.experienceYears) {
    lines.push(
      `Experience: ${pageInfo.experienceYears} ${pageInfo.experienceLabel || "Years"}`
    );
  }
  if (pageInfo?.address) lines.push(`Location: ${pageInfo.address}`);
  if (pageInfo?.email) lines.push(`Email: ${pageInfo.email}`);
  if (pageInfo?.bookingUrl) lines.push(`Booking URL: ${pageInfo.bookingUrl}`);
  if (pageInfo?.phoneNumber) lines.push(`Phone: ${pageInfo.phoneNumber}`);
  if (pageInfo?.responseTime)
    lines.push(`Response Time: ${pageInfo.responseTime}`);
  lines.push(`Portfolio URL: ${siteUrl}`);
  lines.push(`Full Case Study PDF: ${siteUrl}/api/case-study?download=1`);
  if (pageInfo?.backgroundInformation) {
    lines.push(`Bio: ${pageInfo.backgroundInformation}`);
  }

  if (skills && skills.length > 0) {
    lines.push(`\n# Skills`);
    lines.push(
      skills
        .map((s) =>
          s.progress != null ? `${s.title} (${s.progress}%)` : s.title
        )
        .filter(Boolean)
        .join(", ")
    );
  }

  if (experiences && experiences.length > 0) {
    lines.push(`\n# Work Experience`);
    for (const exp of experiences) {
      const start = formatExperienceDate(exp.dateStarted);
      const end = exp.isCurrentlyWorkingHere
        ? "Present"
        : formatExperienceDate(exp.dateEnded);
      const dates = start || end ? ` (${start} - ${end})` : "";
      const techs = (exp.technologies ?? [])
        .map((t) => t?.title)
        .filter(Boolean)
        .join(", ");
      lines.push(`- ${exp.jobTitle} at ${exp.companyName}${dates}`);
      if (techs) lines.push(`  Technologies: ${techs}`);
      if (exp.points && exp.points.length > 0) {
        for (const pt of exp.points) {
          lines.push(`  * ${pt}`);
        }
      }
    }
  }

  if (projects && projects.length > 0) {
    lines.push(`\n# Projects`);
    for (const proj of projects) {
      const slug = proj.slug?.current;
      const techs = (proj.technologies ?? [])
        .map((t) => t?.title)
        .filter(Boolean)
        .join(", ");
      lines.push(`- ${proj.title || "Untitled Project"}`);
      if (slug) {
        lines.push(`  Case Study Page: /projects/${slug}`);
        lines.push(
          `  Single-Project PDF: /api/case-study?slug=${slug}&download=1`
        );
      }
      if (slug && proj.hasDemoVideo) {
        lines.push(`  Demo Video: plays on the case study page`);
      }
      const link = getProjectLink(proj);
      if (link.href) {
        lines.push(`  ${AI_LINK_LABELS[link.kind] ?? "Link"}: ${link.href}`);
      } else if (link.label) {
        lines.push(`  Availability: ${link.label} (no public link)`);
      }
      if (techs) lines.push(`  Tech Stack: ${techs}`);
      if (proj.impactMetrics && proj.impactMetrics.length > 0) {
        lines.push(`  Impact & Outcomes: ${proj.impactMetrics.join(" | ")}`);
      }
      if (proj.summary) {
        lines.push(`  Summary: ${proj.summary.slice(0, 1200)}`);
      }
    }
  }

  if (testimonials && testimonials.length > 0) {
    lines.push(`\n# Approved Client & Team Testimonials`);
    for (const t of testimonials) {
      const meta = [t.role, t.company].filter(Boolean).join(" · ");
      const projectList = [
        ...(t.projects ?? []).map((p) => p?.title).filter(Boolean),
        ...(t.project?.title ? [t.project.title] : []),
      ];
      const uniqueProjects = Array.from(new Set(projectList));
      lines.push(`- ${t.name || "Client"}${meta ? ` (${meta})` : ""}`);
      if (uniqueProjects.length > 0) {
        lines.push(`  Projects: ${uniqueProjects.join(", ")}`);
      }
      if (t.quote) {
        lines.push(`  Quote: "${t.quote}"`);
      }
    }
  }

  if (agentProfile) {
    lines.push(`\n# Personal & Engineering Preferences (Studio Knowledge Base)`);
    if (agentProfile.preferencesNotes) {
      lines.push(agentProfile.preferencesNotes);
    }
    if (agentProfile.customFaqs && agentProfile.customFaqs.length > 0) {
      lines.push(`Custom Q&A:`);
      for (const faq of agentProfile.customFaqs) {
        if (faq?.question && faq?.answer) {
          const cat = faq.category ? `[${faq.category}] ` : "";
          lines.push(`- ${cat}Q: ${faq.question}`);
          lines.push(`  A: ${faq.answer}`);
        }
      }
    }
  }

  if (socials && socials.length > 0) {
    lines.push(`\n# Social Links`);
    for (const s of socials) {
      if (s.title && s.url) {
        lines.push(`- ${s.title}: ${s.url}`);
      }
    }
  }

  const result = {
    ownerName,
    contextText: lines.join("\n"),
  };

  cachedContext = {
    ...result,
    expiresAt: Date.now() + CONTEXT_TTL_MS,
  };

  return result;
}
