import getExperience from "./getExperience";
import getProjects from "./getProjects";
import getPageInfo from "./getPageInfo";
import getSocials from "./getSocials";
import getSkills from "./getSkills";
import getTestimonials from "./getTestimonials";

export type SanityQueriesResult = {
  pageInfo: Awaited<ReturnType<typeof getPageInfo>>;
  experiences: Awaited<ReturnType<typeof getExperience>>;
  projects: Awaited<ReturnType<typeof getProjects>>;
  skills: Awaited<ReturnType<typeof getSkills>>;
  socials: Awaited<ReturnType<typeof getSocials>>;
  testimonials: Awaited<ReturnType<typeof getTestimonials>>;
};

export async function fetchSanityData(): Promise<SanityQueriesResult> {
  const [pageInfo, experiences, projects, skills, socials, testimonials] =
    await Promise.all([
      getPageInfo(),
      getExperience(),
      getProjects(),
      getSkills(),
      getSocials(),
      getTestimonials(),
    ]);

  return {
    pageInfo,
    experiences,
    projects,
    skills,
    socials,
    testimonials,
  };
}
