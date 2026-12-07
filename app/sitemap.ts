import type { MetadataRoute } from "next";
import { client } from "@/sanity/lib/client";
import { SITE_URL } from "./lib/siteConfig";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await client.fetch<
    Array<{ slug: { current: string }; _updatedAt: string }>
  >(
    `*[_type == "projects" && defined(slug.current)]{
      slug,
      _updatedAt
    }`
  );

  const projectUrls = projects.map((project) => ({
    url: `${SITE_URL}/projects/${project.slug.current}`,
    lastModified: project._updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projectUrls,
  ];
}
