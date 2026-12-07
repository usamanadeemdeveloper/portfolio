import { SanityLive } from "@/sanity/lib/live";
import getPageInfo from "@/sanity/lib/getPageInfo";
import getProjects from "@/sanity/lib/getProjects";
import AiAssistantDrawer from "@/app/components/AiAssistant";
import { TechFilterProvider } from "@/app/components/TechFilterContext";
import { DEFAULT_SITE_NAME } from "@/app/lib/siteConfig";

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [pageInfo, projects] = await Promise.all([
    getPageInfo(),
    getProjects(),
  ]);

  const projectShortcuts = (projects ?? []).flatMap((p) =>
    p.title && p.slug?.current
      ? [{ title: p.title, slug: p.slug.current }]
      : []
  );

  return (
    <TechFilterProvider>
      <main className="flex-1">{children}</main>
      <AiAssistantDrawer
        ownerName={pageInfo?.name || DEFAULT_SITE_NAME}
        projects={projectShortcuts}
      />
      {process.env.NODE_ENV === "development" && (
        <SanityLive includeDrafts={false} />
      )}
    </TechFilterProvider>
  );
}
