import { defineQuery } from "next-sanity";
import type { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const PROJECT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "projects" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    summary,
    linkToBuild,
    status,
    seoDescription,
    images,
    demoVideo {
      "url": asset->url,
      poster,
      durationSeconds,
      note
    },
    associatedWith->{
      _id,
      companyName,
      companyImage
    },
    coreTech,
    year,
    platform,
    impactMetrics,
    technologies[]->{
      _id,
      title,
      image
    }
  }
`);

async function getProjectBySlug(slug: string) {
  return cachedSanityFetch<PROJECT_BY_SLUG_QUERY_RESULT>({
    query: PROJECT_BY_SLUG_QUERY,
    params: { slug },
    tags: ["projects", "skill", "experience"],
  });
}

export default getProjectBySlug;
