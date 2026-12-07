import type { Metadata } from "next";
import { SanityLive } from "@/sanity/lib/live";
import getPageInfo from "@/sanity/lib/getPageInfo";
import { urlFor } from "@/sanity/lib/image";
import getProjects from "@/sanity/lib/getProjects";
import AiAssistantDrawer from "@/app/components/AiAssistantDrawer";
import { TechFilterProvider } from "@/app/components/TechFilterContext";

export async function generateMetadata(): Promise<Metadata> {
  const pageInfo = await getPageInfo();
  const baseImage = pageInfo?.heroImage || pageInfo?.profilePic;
  const ogImageUrl = baseImage ? urlFor(baseImage).width(1200).height(630).url() : "";
  const siteUrl = "https://usamanadeem.vercel.app";

  const description =
    pageInfo?.backgroundInformation?.trim().slice(0, 160) ||
    "Full Stack Developer specializing in React, Next.js, and modern web technologies.";

  return {
    title: pageInfo?.name || "Portfolio",
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: "/icon",
      apple: "/apple-icon",
    },
    openGraph: {
      title: pageInfo?.name || "Portfolio",
      description,
      url: "/",
      type: "website",
      images: ogImageUrl ? [{
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: pageInfo?.name || "Portfolio",
      }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: pageInfo?.name || "Portfolio",
      description,
      images: ogImageUrl ? [ogImageUrl] : [],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [pageInfo, projects] = await Promise.all([
    getPageInfo(),
    getProjects(),
  ]);

  const projectShortcuts = (projects ?? [])
    .filter((p) => Boolean(p.title && p.slug?.current))
    .map((p) => ({
      title: p.title!,
      slug: p.slug!.current!,
    }));

  return (
    <TechFilterProvider>
      <main className="flex-1">{children}</main>
      <AiAssistantDrawer
        ownerName={pageInfo?.name || "Usama Nadeem"}
        projects={projectShortcuts}
      />
      <SanityLive />
    </TechFilterProvider>
  );
}
