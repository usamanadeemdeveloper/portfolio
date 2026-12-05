import QRCode from "qrcode";
import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/live";
import { urlFor } from "@/sanity/lib/image";
import getPageInfo from "@/sanity/lib/getPageInfo";
import getExperience from "@/sanity/lib/getExperience";
import getSkills from "@/sanity/lib/getSkills";
import getSocials from "@/sanity/lib/getSocials";
import { CaseStudyData, CaseStudyProject } from "./types";

const CASE_STUDY_PROJECTS_QUERY = defineQuery(`
  *[_type == "projects" && (!defined($slug) || slug.current == $slug)] | order(year desc, _createdAt desc) {
    _id,
    title,
    slug,
    summary,
    linkToBuild,
    coreTech,
    year,
    platform,
    images,
    technologies[]->{
      _id,
      title
    }
  }
`);

type RawProject = {
  _id: string;
  title?: string | null;
  slug?: { current?: string | null } | null;
  summary?: string | null;
  linkToBuild?: string | null;
  coreTech?: string | null;
  year?: number | null;
  platform?: string | null;
  images?: Array<{ asset?: { _ref?: string } }> | null;
  technologies?: Array<{ _id: string; title?: string | null }> | null;
};

function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function toSafeSlug(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "portfolio"
  );
}

async function makeQrDataUrl(targetUrl: string): Promise<string | undefined> {
  try {
    return await QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 1,
      color: { dark: "#0A1428", light: "#FFFFFF" },
    });
  } catch {
    return undefined;
  }
}

export async function getCaseStudyData(
  slugParam: string | null
): Promise<CaseStudyData | null> {
  const [pageInfo, experiences, skills, socials, projectsRes] =
    await Promise.all([
      getPageInfo(),
      getExperience(),
      getSkills(),
      getSocials(),
      sanityFetch({
        query: CASE_STUDY_PROJECTS_QUERY,
        params: { slug: slugParam },
        tags: ["projects"],
      }),
    ]);

  const rawProjects = projectsRes.data ?? [];

  if (slugParam && rawProjects.length === 0) {
    return null;
  }

  const siteUrl =
    sanitizeHttpUrl(pageInfo?.canonicalUrl)?.replace(/\/$/, "") ||
    "https://usamanadeem.vercel.app";

  const projects: CaseStudyProject[] = await Promise.all(
    rawProjects.map(async (project) => {
      const slug = project.slug?.current || "";
      const safeLink = sanitizeHttpUrl(project.linkToBuild);
      const qrTargetUrl =
        safeLink || (slug ? `${siteUrl}/projects/${slug}` : siteUrl);

      const imageUrls = (project.images ?? [])
        .slice(0, 3)
        .filter((img) => Boolean(img?.asset?._ref))
        .map((img) =>
          urlFor(img).width(1400).fit("max").format("jpg").quality(85).url()
        );

      const qrDataUrl = await makeQrDataUrl(qrTargetUrl);

      return {
        _id: project._id,
        title: project.title || "Untitled Project",
        slug,
        summary: project.summary || "",
        linkToBuild: safeLink,
        coreTech: project.coreTech,
        year: project.year,
        platform: project.platform,
        imageUrls,
        technologies: (project.technologies ?? [])
          .map((t) => t?.title)
          .filter((t): t is string => Boolean(t)),
        qrDataUrl,
        qrTargetUrl,
      };
    })
  );

  const portfolioQrDataUrl = slugParam
    ? undefined
    : await makeQrDataUrl(siteUrl);

  return {
    name: pageInfo?.name || "Portfolio",
    role: pageInfo?.role || "Full Stack Developer",
    backgroundInformation: pageInfo?.backgroundInformation || "",
    availability: pageInfo?.availability,
    experienceYears: pageInfo?.experienceYears,
    experienceLabel: pageInfo?.experienceLabel,
    email: pageInfo?.email,
    phoneNumber: pageInfo?.phoneNumber,
    address: pageInfo?.address,
    contactQuote: pageInfo?.contactQuote,
    responseTime: pageInfo?.responseTime,
    siteUrl,
    portfolioQrDataUrl,
    skills: (skills ?? [])
      .map((s) => s.title)
      .filter((t): t is string => Boolean(t)),
    experiences: (experiences ?? []).map((exp) => ({
      _id: exp._id,
      jobTitle: exp.jobTitle || "",
      companyName: exp.companyName || "",
      dateStarted: exp.dateStarted,
      dateEnded: exp.dateEnded,
      isCurrentlyWorkingHere: exp.isCurrentlyWorkingHere,
    })),
    socials: (socials ?? [])
      .filter((s) => Boolean(s.title && sanitizeHttpUrl(s.url)))
      .map((s) => ({ title: s.title!, url: sanitizeHttpUrl(s.url)! })),
    projects,
  };
}
