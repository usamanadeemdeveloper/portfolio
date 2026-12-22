import {
  CodeBracketIcon,
  LockClosedIcon,
  PauseIcon,
} from "@heroicons/react/20/solid";
import type { ProjectLinkKind } from "@/app/lib/projectLink";

const BADGES = {
  live: {
    text: "Live",
    style: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    Icon: null,
  },
  store: {
    text: "Available",
    style: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    Icon: null,
  },
  code: {
    text: "Public code",
    style: "border-blue-400/25 bg-blue-400/10 text-blue-300",
    Icon: CodeBracketIcon,
  },
  paused: {
    text: "Paused",
    style: "border-amber-300/25 bg-amber-300/10 text-amber-200",
    Icon: PauseIcon,
  },
  private: {
    text: "Private",
    style: "border-white/15 bg-white/[0.06] text-white/70",
    Icon: LockClosedIcon,
  },
} as const;

type Props = {
  kind: ProjectLinkKind;
  className?: string;
};

export default function ProjectStatusBadge({ kind, className = "" }: Props) {
  if (kind === "none") return null;
  const { text, style, Icon } = BADGES[kind];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${style} ${className}`}
    >
      {Icon ? (
        <Icon className="h-3 w-3" aria-hidden />
      ) : (
        <span className="relative flex h-1.5 w-1.5" aria-hidden>
          <span className="absolute inset-0 rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
          <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
      )}
      {text}
    </span>
  );
}
