import { defineQuery } from "next-sanity";
import type { SOCIALS_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const SOCIALS_QUERY = defineQuery(`*[_type == "social"]`);

async function getSocials() {
  return cachedSanityFetch<SOCIALS_QUERY_RESULT>({
    query: SOCIALS_QUERY,
    tags: ["social"],
  });
}

export default getSocials;
