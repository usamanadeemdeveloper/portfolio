import { defineQuery } from "next-sanity";
import type { AGENT_PROFILE_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const AGENT_PROFILE_QUERY = defineQuery(`
  *[_type == "agentProfile"][0]{
    _id,
    title,
    preferencesNotes,
    customFaqs[]{
      category,
      question,
      answer
    }
  }
`);

async function getAgentProfile() {
  return cachedSanityFetch<AGENT_PROFILE_QUERY_RESULT>({
    query: AGENT_PROFILE_QUERY,
    tags: ["agentProfile"],
  });
}

export default getAgentProfile;
