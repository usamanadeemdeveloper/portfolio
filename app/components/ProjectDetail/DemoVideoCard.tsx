"use client";

import { useState } from "react";
import Image from "next/image";
import { PlayIcon } from "@heroicons/react/24/solid";
import { trackDemoVideoPlayed } from "@/app/lib/analytics";
import { formatDuration } from "@/app/lib/formatDuration";
import { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";

type Props = {
  project: NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;
};

// The play button disappears on click, so keyboard users continue on the player.
function focusPlayer(element: HTMLVideoElement | null) {
  element?.focus();
}

export default function DemoVideoCard({ project }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const video = project.demoVideo;

  if (!video?.url) return null;

  const poster = video.poster?.asset ? video.poster : project.images?.[0];
  const length = formatDuration(video.durationSeconds);

  function handlePlay() {
    setIsPlaying(true);
    trackDemoVideoPlayed(project.slug?.current);
  }

  return (
    <figure className="space-y-4">
      <div className="relative">
        <div className="pointer-events-none absolute -inset-3 rounded-[2.5rem] bg-gradient-to-r from-blue-500/20 to-cyan-500/10 opacity-60 blur-2xl" />

        <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.03] p-2 shadow-2xl sm:p-3">
          <div className="relative aspect-video overflow-hidden rounded-[1.5rem] border border-white/5 bg-slate-950">
            {isPlaying ? (
              // The videos have their subtitles in the picture.
              <video
                ref={focusPlayer}
                src={video.url}
                controls
                autoPlay
                playsInline
                aria-label={`${project.title} demo video`}
                className="h-full w-full outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={handlePlay}
                aria-label={`Play the ${project.title} demo video${length ? `, ${length}` : ""}`}
                className="group absolute inset-0 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-400"
              >
                {poster && (
                  <Image
                    src={urlFor(poster).width(1600).auto("format").url()}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-slate-950/10" />

                <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-blue-600 text-white shadow-[0_0_60px_rgba(59,130,246,0.55)] transition duration-300 group-hover:scale-110 group-hover:bg-blue-500 sm:h-20 sm:w-20">
                  <PlayIcon className="ml-1 h-7 w-7 sm:h-8 sm:w-8" aria-hidden />
                </span>

                <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 sm:inset-x-6 sm:bottom-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white">
                    Watch the demo
                  </span>
                  {length && (
                    <span className="rounded-full border border-white/15 bg-slate-950/70 px-3 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-md">
                      {length}
                    </span>
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {video.note && (
        <figcaption className="px-2 text-sm leading-relaxed text-white/50">
          {video.note}
        </figcaption>
      )}
    </figure>
  );
}
