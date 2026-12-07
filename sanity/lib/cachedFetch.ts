import type { QueryParams } from "next-sanity";
import { client } from "./client";

const serverClient = client.withConfig({ useCdn: false });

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
    next: {
      revalidate,
      tags,
    },
  });
}
