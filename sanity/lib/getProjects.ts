import { defineQuery } from "next-sanity";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const PROJECTS_QUERY = defineQuery(`
  *[_type == "projects"] {
    _id,
    title,
    slug,
    summary,
    linkToBuild,
    images,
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
    tags: ["projects"],
  });
}

export default getProjects;
