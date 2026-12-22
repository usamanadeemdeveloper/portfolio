import type { QueryParams } from "next-sanity";
import { client } from "./client";

// Local only: `SANITY_PREVIEW_DRAFTS=1 pnpm dev` shows unpublished Studio drafts.
const previewDrafts =
  process.env.NODE_ENV === "development" &&
  process.env.SANITY_PREVIEW_DRAFTS === "1";

const serverClient = client.withConfig({
  useCdn: false,
  ...(previewDrafts
    ? { perspective: "drafts" as const, token: process.env.SANITY_API_TOKEN }
    : {}),
});

// `tags` must list every document type the query reads, including types reached
// through references (`->`), so the Studio webhook refreshes all of them.
export async function cachedSanityFetch<QueryResponse>({
  query,
  params = {},
  tags,
  revalidate = 3600,
}: {
  query: string;
  params?: QueryParams;
  tags: string[];
  revalidate?: number;
}): Promise<QueryResponse> {
  return serverClient.fetch<QueryResponse>(query, params, {
    ...(previewDrafts
      ? { cache: "no-store" as const }
      : { next: { revalidate, tags } }),
  });
}
