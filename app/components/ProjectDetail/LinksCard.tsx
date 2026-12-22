"use client";

import { LockClosedIcon, PauseIcon } from "@heroicons/react/24/outline";
import { trackCaseStudyPdfDownloaded } from "@/app/lib/analytics";
import ProjectLinkButton from "@/app/components/ProjectLinkButton";
import { getProjectLink } from "@/app/lib/projectLink";
import { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";

type Props = {
  project: NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;
};

export default function LinksCard({ project }: Props) {
  const slug = project.slug?.current;
  const pdfHref = slug
    ? `/api/case-study?slug=${encodeURIComponent(slug)}&download=1`
    : "/api/case-study?download=1";

  const link = getProjectLink(project);
  const UnavailableIcon = link.kind === "paused" ? PauseIcon : LockClosedIcon;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white/30 uppercase tracking-[0.2em]">
        Project Links
      </h3>

      <ProjectLinkButton
        link={link}
        title={project.title}
        slug={slug}
        size="full"
      />

      {link.note && (
        <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              link.kind === "paused"
                ? "border-amber-300/20 bg-amber-300/10 text-amber-200"
                : "border-white/10 bg-white/5 text-white/70"
            }`}
          >
            <UnavailableIcon className="h-5 w-5" aria-hidden />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-bold text-white/90">{link.label}</p>
            <p className="text-sm leading-relaxed text-white/60">{link.note}</p>
          </div>
        </div>
      )}

      <a
        href={pdfHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackCaseStudyPdfDownloaded({
            scope: slug ? "single" : "full",
            slug: slug || undefined,
          })
        }
        className="block w-full border border-white/15 bg-white/5 px-8 py-4 rounded-2xl text-center text-white/90 font-bold text-sm uppercase tracking-widest hover:bg-white/10 hover:border-blue-400/50 transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
      >
        Download Case Study PDF
      </a>
    </div>
  );
}
