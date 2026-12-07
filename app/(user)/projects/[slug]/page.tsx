import { Metadata } from "next";
import { notFound } from "next/navigation";

import Header from "@/app/components/Header";
import getProjectBySlug from "@/sanity/lib/getProjectBySlug";
import getSocials from "@/sanity/lib/getSocials";
import { urlFor } from "@/sanity/lib/image";
import { DEFAULT_SITE_NAME } from "@/app/lib/siteConfig";
import {
  BackToProjects,
  HeroSection,
  ContentSection,
  StructuredData,
} from "@/app/components/ProjectDetail";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project?.title) {
    return {
      title: "Project Not Found",
      description: "The requested project case study could not be found.",
    };
  }

  return {
    title: project.title,
    description: project.seoDescription || "No description available",
    alternates: {
      canonical: `/projects/${slug}`,
    },
    openGraph: {
      title: project.title,
      description: project.seoDescription || "No description available",
      type: "article",
      url: `/projects/${slug}`,
      siteName: `${DEFAULT_SITE_NAME} Portfolio`,
      images: project.images?.[0]
        ? [
            {
              url: urlFor(project.images[0]).width(1200).height(630).url(),
              width: 1200,
              height: 630,
              alt: project.title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.seoDescription || "No description available",
      images: project.images?.[0]
        ? [urlFor(project.images[0]).width(1200).height(630).url()]
        : [],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, socials] = await Promise.all([
    getProjectBySlug(slug),
    getSocials(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="bg-background text-foreground min-h-screen overflow-y-scroll overflow-x-hidden scroll-smooth scrollbar-thin scrollbar-track-slate-900/20 scrollbar-thumb-blue-500/20 hover:scrollbar-thumb-blue-500/40">
      <StructuredData project={project} slug={slug} />

      <Header socials={socials} />

      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-32 sm:pt-40">
        <BackToProjects />
        <HeroSection project={project} />
        <ContentSection project={project} />
      </div>
    </div>
  );
}
