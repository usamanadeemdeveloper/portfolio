"use client";

import Link from "next/link";
import {
  ArrowTopRightOnSquareIcon,
  BriefcaseIcon,
  CpuChipIcon,
  DocumentArrowDownIcon,
  EnvelopeIcon,
  FolderIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { trackCaseStudyPdfDownloaded } from "@/app/lib/analytics";
import { ProjectShortcut, SECTION_LINKS } from "./types";

type QuickActionsTabProps = {
  projects: ProjectShortcut[];
  onNavigate: () => void;
};

const SECTION_ICONS: Record<string, typeof UserCircleIcon> = {
  About: UserCircleIcon,
  Experience: BriefcaseIcon,
  Skills: CpuChipIcon,
  Projects: FolderIcon,
  Contact: EnvelopeIcon,
};

export function QuickActionsTab({
  projects,
  onNavigate,
}: QuickActionsTabProps) {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
          Export
        </p>
        <a
          href="/api/case-study?download=1"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCaseStudyPdfDownloaded({ scope: "full" })}
          className="group flex items-center justify-between rounded-xl border border-blue-400/35 bg-gradient-to-r from-blue-600/20 to-blue-500/10 px-4 py-3 text-xs text-blue-200 hover:border-blue-400/60 hover:from-blue-600/30 transition-all"
        >
          <div>
            <p className="font-semibold text-white">
              Download Full Case Study PDF
            </p>
            <p className="text-[11px] text-blue-300/75 mt-0.5">
              Print-ready A4 dossier with QR links
            </p>
          </div>
          <DocumentArrowDownIcon className="h-5 w-5 shrink-0 text-blue-400 transition-transform group-hover:translate-y-0.5" />
        </a>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
          Jump to Section
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SECTION_LINKS.map((item) => {
            const Icon = SECTION_ICONS[item.label] ?? FolderIcon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white/80 hover:border-blue-400/40 hover:bg-white/[0.08] hover:text-white transition-all"
              >
                <Icon className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {projects.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
            Projects
          </p>
          <div className="space-y-1.5">
            {projects.map((proj) => (
              <Link
                key={proj.slug}
                href={`/projects/${proj.slug}`}
                onClick={onNavigate}
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white/85 hover:border-blue-400/40 hover:bg-white/[0.08] transition-all"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <FolderIcon className="h-4 w-4 shrink-0 text-blue-400/80" />
                  <span className="truncate">{proj.title}</span>
                </span>
                <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 shrink-0 text-white/35 transition-colors group-hover:text-blue-400" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
