import { defineQuery } from "next-sanity";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const PROJECTS_QUERY = defineQuery(`
  *[_type == "projects"] | order(coalesce(featuredOrder, 9999) asc, year desc, _createdAt desc) {
    _id,
    title,
    slug,
    summary,
    seoDescription,
    linkToBuild,
    status,
    images,
    "hasDemoVideo": defined(demoVideo.asset),
    associatedWith->{
      _id,
      companyName,
      companyImage
    },
    impactMetrics,
    technologies[]->{
      _id,
      title,
      image
    }
  }
`);

async function getProjects() {
  return cachedSanityFetch<PROJECTS_QUERY_RESULT>({
    query: PROJECTS_QUERY,
    tags: ["projects", "skill", "experience"],
  });
}

export default getProjects;
