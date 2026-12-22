"use client";

import {
  ArrowUpRightIcon,
  CodeBracketIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/outline";
import { trackProjectLiveClicked } from "@/app/lib/analytics";
import type { ProjectLink } from "@/app/lib/projectLink";

type Props = {
  link: ProjectLink;
  title?: string | null;
  slug?: string | null;
  size: "card" | "full";
};

const SIZES = {
  card: "px-6 py-3.5 text-xs",
  full: "w-full px-8 py-5 text-sm",
};

const SOLID =
  "tech-pill border-blue-400/40 bg-gradient-to-b from-blue-500 to-blue-700 shadow-lg shadow-blue-900/40 hover:from-blue-400 hover:to-blue-600";
const TINTED =
  "border-blue-500/25 bg-blue-600/20 shadow-xl shadow-blue-900/10 hover:border-blue-400/60 hover:bg-blue-600";

export default function ProjectLinkButton({ link, title, slug, size }: Props) {
  if (!link.href) return null;

  const Icon =
    link.kind === "store"
      ? ShoppingBagIcon
      : link.kind === "code"
        ? CodeBracketIcon
        : ArrowUpRightIcon;
  const isProminent = link.kind === "store" || size === "full";

  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackProjectLiveClicked({ title, slug, kind: link.kind })}
      className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border font-bold uppercase tracking-widest text-white transition-all duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 ${SIZES[size]} ${isProminent ? SOLID : TINTED}`}
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
      {link.label}
      <span className="sr-only">
        {title ? `: ${title}` : ""} (opens in a new tab)
      </span>
    </a>
  );
}
