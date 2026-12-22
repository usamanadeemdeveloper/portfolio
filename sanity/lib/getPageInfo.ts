import { defineQuery } from "next-sanity";
import type { PAGE_INFO_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const PAGE_INFO_QUERY = defineQuery(`*[_type == "pageInfo"][0]`);

async function getPageInfo() {
  return cachedSanityFetch<PAGE_INFO_QUERY_RESULT>({
    query: PAGE_INFO_QUERY,
    tags: ["pageInfo"],
  });
}

export default getPageInfo;
