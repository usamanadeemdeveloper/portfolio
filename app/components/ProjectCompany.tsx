import Image from "next/image";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";

const SIZES = {
  sm: { box: "h-6 w-6 rounded-md", text: "text-xs text-white/70" },
  md: { box: "h-9 w-9 rounded-lg", text: "text-white/80" },
} as const;

type Props = {
  company: PROJECTS_QUERY_RESULT[number]["associatedWith"];
  size?: keyof typeof SIZES;
  className?: string;
  hasVisibleLabel?: boolean;
};

export default function ProjectCompany({
  company,
  size = "sm",
  className = "",
  hasVisibleLabel = false,
}: Props) {
  if (!company?.companyName) return null;
  const { box, text } = SIZES[size];

  return (
    <p className={`flex items-center gap-2.5 font-bold ${text} ${className}`}>
      {company.companyImage && (
        <span
          className={`relative shrink-0 overflow-hidden border border-white/10 ${box}`}
        >
          <Image
            src={urlFor(company.companyImage).width(96).auto("format").url()}
            alt=""
            fill
            unoptimized
            sizes="36px"
            className="bg-white object-cover"
          />
        </span>
      )}
      {!hasVisibleLabel && <span className="sr-only">Associated with</span>}
      {company.companyName}
    </p>
  );
}
