import { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";
import { DEFAULT_SITE_NAME, SITE_URL } from "@/app/lib/siteConfig";

type Props = {
  project: NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;
  slug: string;
};

export default function StructuredData({ project, slug }: Props) {
  const imageUrl = project.images?.[0]
    ? urlFor(project.images[0]).width(1200).height(630).url()
    : undefined;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: project.title,
          description: project.seoDescription || "Project case study",
          url: `${SITE_URL}/projects/${slug}`,
          ...(imageUrl ? { image: imageUrl } : {}),
          author: {
            "@type": "Person",
            name: DEFAULT_SITE_NAME,
          },
          keywords: project.technologies
            ?.map((tech) => tech?.title)
            .filter(Boolean)
            .join(", "),
        }),
      }}
    />
  );
}
