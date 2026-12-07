import { defineQuery } from "next-sanity";
import type { GetPageInfoResult } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

const PAGE_INFO_QUERY = defineQuery(`*[_type == "pageInfo"][0]`);

async function getPageInfo() {
  return cachedSanityFetch<GetPageInfoResult>({
    query: PAGE_INFO_QUERY,
    tags: ["pageInfo"],
  });
}

export default getPageInfo;
