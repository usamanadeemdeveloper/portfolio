"use client";

import { PAGE_INFO_QUERY_RESULT } from "@/sanity.types";
import { urlFor } from "@/sanity/lib/image";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";

const BackgroundCircles = dynamic(() => import("./BackgroundCircles"), {
  ssr: false,
});

type HeroProps = {
  pageInfo: PAGE_INFO_QUERY_RESULT;
};

const sections = ["about", "experience", "skills", "projects"] as const;

function Hero({ pageInfo }: HeroProps) {
  const [text] = useTypewriter({
    words: pageInfo?.heroTypewriterWords || [],
    loop: true,
    delaySpeed: 2000,
  });

  return (
    <div className="min-h-screen flex flex-col space-y-6 sm:space-y-8 items-center justify-center text-center overflow-hidden px-4 pt-16 sm:pt-20">
      <BackgroundCircles />

      {pageInfo?.heroImage && (
        <Image
          className="relative rounded-full mx-auto object-cover border-4 border-primary w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36"
          src={urlFor(pageInfo.heroImage).width(400).auto("format").url()}
          alt={`Profile image of ${pageInfo?.name}`}
          sizes="(max-width: 640px) 96px, 144px"
          height={144}
          width={144}
          loading="eager"
          fetchPriority="high"
          preload
        />
      )}

      <div className="z-20">
        <h1 className="text-[10px] sm:text-sm uppercase text-secondary pb-2 tracking-[6px] sm:tracking-[15px]">
          {pageInfo?.role}
        </h1>

        <h2 className="text-base sm:text-2xl md:text-4xl lg:text-5xl font-semibold px-2 sm:px-6 md:px-10 leading-snug">
          <span className="sr-only">
            {pageInfo?.heroTypewriterWords?.[0] || pageInfo?.name}
          </span>
          <span
            aria-hidden="true"
            className="mr-2 sm:mr-3 inline-flex items-center flex-wrap justify-center"
          >
            {text}
            <Cursor cursorColor="var(--color-accent)" aria-hidden="true" />
          </span>
        </h2>

        <div className="pt-8 sm:pt-10 flex flex-wrap justify-center gap-3 sm:gap-4">
          {sections.map((section, i) => (
            <Link
              key={section}
              href={`#${section}`}
              style={{ animationDelay: `${0.3 + i * 0.1}s` }}
              className="motion-entrance heroButton capitalize inline-block animate-[heroFadeUp_0.4s_cubic-bezier(0.16,1,0.3,1)_both] transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-95"
            >
              {section}
            </Link>
          ))}
        </div>

        {pageInfo?.bookingUrl && (
          <div
            style={{ animationDelay: "0.75s" }}
            className="motion-entrance pt-5 flex justify-center animate-[heroFadeUp_0.45s_cubic-bezier(0.16,1,0.3,1)_both]"
          >
            <a
              href={pageInfo.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/35 bg-blue-600/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:border-blue-400/70 hover:bg-blue-600/30 transition-all"
            >
              <CalendarDaysIcon className="h-3.5 w-3.5 text-blue-400" />
              <span>Book a Call</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default Hero;
