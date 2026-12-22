import { PAGE_INFO_QUERY_RESULT, SOCIALS_QUERY_RESULT } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_SITE_NAME,
  SITE_URL,
} from "@/app/lib/siteConfig";
import { isExternalHttpUrl } from "@/app/lib/urlUtils";

type PersonStructuredDataProps = {
  pageInfo: PAGE_INFO_QUERY_RESULT;
  socials: SOCIALS_QUERY_RESULT;
};

export default function PersonStructuredData({
  pageInfo,
  socials,
}: PersonStructuredDataProps) {
  const imageSource = pageInfo?.heroImage || pageInfo?.profilePic;
  const imageUrl = imageSource ? urlFor(imageSource).width(800).url() : undefined;
  const sameAs = socials
    .map((s) => s.url?.trim())
    .filter((url): url is string => Boolean(url && isExternalHttpUrl(url)));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: pageInfo?.name || DEFAULT_SITE_NAME,
    jobTitle: pageInfo?.role || "Full Stack Developer",
    description:
      pageInfo?.backgroundInformation?.trim().slice(0, 200) ||
      DEFAULT_DESCRIPTION,
    url: SITE_URL,
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
