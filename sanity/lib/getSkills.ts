import { defineQuery } from "next-sanity";
import type { SKILLS_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const SKILLS_QUERY = defineQuery(`*[_type == "skill"]`);

async function getSkills() {
  return cachedSanityFetch<SKILLS_QUERY_RESULT>({
    query: SKILLS_QUERY,
    tags: ["skill"],
  });
}

export default getSkills;
