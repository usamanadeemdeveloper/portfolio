import { defineQuery } from "next-sanity";
import type { GetSkillsResult } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const SKILLS_QUERY = defineQuery(`*[_type == "skill"]`);

async function getSkills() {
  return cachedSanityFetch<GetSkillsResult>({
    query: SKILLS_QUERY,
    tags: ["skill"],
  });
}

export default getSkills;
