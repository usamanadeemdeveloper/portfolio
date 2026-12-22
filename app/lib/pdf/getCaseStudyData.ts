import QRCode from "qrcode";
import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/live";
import { urlFor } from "@/sanity/lib/image";
import getPageInfo from "@/sanity/lib/getPageInfo";
import getExperience from "@/sanity/lib/getExperience";
import getSkills from "@/sanity/lib/getSkills";
import getSocials from "@/sanity/lib/getSocials";
import { sanitizeHttpUrl } from "@/app/lib/urlUtils";
import { getProjectLink } from "@/app/lib/projectLink";
import { SITE_URL } from "@/app/lib/siteConfig";
import { CaseStudyData, CaseStudyProject } from "./types";

const CASE_STUDY_PROJECTS_QUERY = defineQuery(`
  *[_type == "projects" && (!defined($slug) || slug.current == $slug)] | order(coalesce(featuredOrder, 9999) asc, year desc, _createdAt desc) {
    _id,
    title,
    slug,
    summary,
    linkToBuild,
    status,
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
    sanitizeHttpUrl(pageInfo?.canonicalUrl)?.replace(/\/$/, "") || SITE_URL;

  const projects: CaseStudyProject[] = await Promise.all(
    rawProjects.map(async (project) => {
      const slug = project.slug?.current || "";
      const link = getProjectLink(project);
      const qrTargetUrl =
        link.href || (slug ? `${siteUrl}/projects/${slug}` : siteUrl);

      const imageUrls = (project.images ?? [])
        .slice(0, 3)
        .filter((img) => Boolean(img?.asset?._ref))
        .map((img) =>
          urlFor(img).width(1400).fit("max").format("jpg").quality(85).url()
        );

      const qrDataUrl = await makeQrDataUrl(qrTargetUrl);

      return {
        _id: project._id,
        title: project.title ? String(project.title) : "Untitled Project",
        slug,
        summary: project.summary ? String(project.summary) : "",
        link,
        coreTech: project.coreTech ? String(project.coreTech) : undefined,
        year:
          typeof project.year === "number"
            ? project.year
            : project.year
              ? Number(project.year)
              : null,
        platform: project.platform ? String(project.platform) : undefined,
        imageUrls,
        technologies: (project.technologies ?? []).flatMap((t) =>
          t?.title ? [String(t.title)] : []
        ),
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
    skills: (skills ?? []).flatMap((s) => (s.title ? [String(s.title)] : [])),
    experiences: (experiences ?? []).map((exp) => ({
      _id: exp._id,
      jobTitle: exp.jobTitle ? String(exp.jobTitle) : "",
      companyName: exp.companyName ? String(exp.companyName) : "",
      dateStarted: exp.dateStarted ? String(exp.dateStarted) : undefined,
      dateEnded: exp.dateEnded ? String(exp.dateEnded) : undefined,
      isCurrentlyWorkingHere: exp.isCurrentlyWorkingHere,
    })),
    socials: (socials ?? []).flatMap((s) => {
      const safeUrl = sanitizeHttpUrl(s.url);
      return s.title && safeUrl ? [{ title: String(s.title), url: safeUrl }] : [];
    }),
    projects,
  };
}
