import { defineQuery } from "next-sanity";
import type { EXPERIENCE_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const EXPERIENCE_QUERY = defineQuery(`
  *[_type == "experience"] | order(
    isCurrentlyWorkingHere desc, 
    dateEnded desc, 
    dateStarted desc
  ) {
    _id,
    jobTitle,
    companyName,
    companyImage,
    dateStarted,
    dateEnded,
    isCurrentlyWorkingHere,
    points,
    technologies[]->{
      _id,
      image,
      title,
      progress,
    }
  }
`);

async function getExperience() {
  return cachedSanityFetch<EXPERIENCE_QUERY_RESULT>({
    query: EXPERIENCE_QUERY,
    tags: ["experience", "skill"],
  });
}

export default getExperience;
