import { defineQuery } from "next-sanity";
import { sanityFetch } from "./live";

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
  const result = await sanityFetch({
    query: AGENT_PROFILE_QUERY,
    tags: ["agentProfile"],
  });
  return result.data;
}

export default getAgentProfile;
