"use client";

import {
  trackCaseStudyPdfDownloaded,
  trackProjectLiveClicked,
} from "@/app/lib/analytics";
import { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";

type Props = {
  project: NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;
};

export default function LinksCard({ project }: Props) {
  const slug = project.slug?.current;
  const pdfHref = slug
    ? `/api/case-study?slug=${encodeURIComponent(slug)}&download=1`
    : "/api/case-study?download=1";

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white/30 uppercase tracking-[0.2em]">
        Project Links
      </h3>

      {project.linkToBuild && (
        <a
          href={project.linkToBuild}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackProjectLiveClicked({
              title: project.title,
              slug,
            })
          }
          className="block w-full bg-blue-600 px-8 py-5 rounded-2xl text-center text-white font-bold text-sm uppercase tracking-widest hover:bg-blue-500 transition-all"
        >
          Visit Live Site
        </a>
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
        className="block w-full border border-white/15 bg-white/5 px-8 py-4 rounded-2xl text-center text-white/90 font-bold text-sm uppercase tracking-widest hover:bg-white/10 hover:border-blue-400/50 transition-all"
      >
        Download Case Study PDF
      </a>
    </div>
  );
}
