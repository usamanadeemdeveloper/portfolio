import { defineQuery } from "next-sanity";
import type { GetSocialsResult } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const SOCIALS_QUERY = defineQuery(`*[_type == "social"]`);

async function getSocials() {
  return cachedSanityFetch<GetSocialsResult>({
    query: SOCIALS_QUERY,
    tags: ["social"],
  });
}

export default getSocials;
