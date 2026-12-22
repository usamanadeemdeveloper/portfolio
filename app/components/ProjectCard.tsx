"use client";

import { ArrowRightIcon, ArrowTrendingUpIcon } from "@heroicons/react/24/outline";
import { PlayIcon } from "@heroicons/react/24/solid";
import ProjectCompany from "@/app/components/ProjectCompany";
import ProjectLinkButton from "@/app/components/ProjectLinkButton";
import ProjectStatusBadge from "@/app/components/ProjectStatusBadge";
import { getProjectLink } from "@/app/lib/projectLink";
import { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { isGif, urlFor } from "@/sanity/lib/image";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

type ProjectCardProps = {
  project: PROJECTS_QUERY_RESULT[number];
  cardsPerView: number;
  index: number;
};

function ProjectCard({ project, index, cardsPerView }: ProjectCardProps) {
  const firstImage = project.images?.[0];
  const imageUrl = firstImage
    ? urlFor(firstImage).width(1200).auto("format").url()
    : null;
  const isGifImage = imageUrl ? isGif(imageUrl) : false;
  const impactMetrics = project.impactMetrics?.filter(Boolean);

  const caseStudyHref = project.slug?.current
    ? `/projects/${project.slug.current}`
    : null;

  const link = getProjectLink(project);

  return (
    <div
      className={`w-full ${
        cardsPerView === 2 ? "lg:w-1/2" : "w-full"
      } flex-shrink-0 snap-start flex justify-center p-5 sm:p-8 lg:p-10`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="group relative w-full h-full max-w-2xl"
      >
        {/* Outer Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-[2rem] blur-xl opacity-40 md:opacity-0 md:group-hover:opacity-100 transition duration-1000" />

        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 relative flex flex-col h-full rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden transition-all duration-500 md:hover:border-white/20 shadow-2xl">
          {/* IMAGE — clicking image navigates to case study */}
          {imageUrl && (
            <Link
              href={caseStudyHref || "#"}
              className={`block ${!caseStudyHref && "pointer-events-none cursor-not-allowed"}`}
              tabIndex={!caseStudyHref ? -1 : undefined}
            >
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="relative w-full aspect-video overflow-hidden p-4 pb-0"
              >
                <div className="relative w-full h-full rounded-[1.2rem] sm:rounded-[1.5rem] overflow-hidden border border-white/5">
                  <Image
                    alt={project.title || "Project preview"}
                    src={imageUrl}
                    className="object-cover transition-transform duration-1000 md:group-hover:scale-110"
                    unoptimized={isGifImage}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent md:from-black/60 md:via-black/15" />

                  {/* Glass Badge */}
                  <div
                    className={`absolute top-4 right-4 bg-slate-950/60 backdrop-blur-md border border-white/15 px-4 py-2 rounded-full transition-all duration-500 ${
                      project.hasDemoVideo
                        ? ""
                        : "md:opacity-0 md:group-hover:opacity-100"
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-[10px] text-white font-bold uppercase tracking-widest">
                      {project.hasDemoVideo && (
                        <PlayIcon className="h-3 w-3 text-blue-400" aria-hidden />
                      )}
                      {project.hasDemoVideo ? "Case Study + Video" : "Case Study"}
                    </p>
                  </div>

                  {/* Mobile Title Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 md:hidden">
                    <h3 className="text-xl font-bold text-white mb-1 truncate">
                      {project.title}
                    </h3>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em]">
                        Project #{index + 1}
                      </p>
                      <ProjectStatusBadge
                        kind={link.kind}
                        className="backdrop-blur-md"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          )}

          <div className="p-6 sm:p-8 lg:p-10 flex flex-col flex-1">
            {/* Desktop Header */}
            <div className="hidden md:flex min-h-7 items-center gap-4 mb-6">
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.4em]">
                #{index + 1} Selected Works
              </span>
              <div className="h-px flex-1 bg-white/5" />
              <ProjectStatusBadge kind={link.kind} />
            </div>

            <h3 className="hidden md:block text-3xl sm:text-4xl font-bold text-white mb-4 md:group-hover:text-blue-400 transition-colors duration-300">
              {project.title}
            </h3>

            <ProjectCompany company={project.associatedWith} className="mb-4" />

            <p className="text-white/40 text-sm sm:text-base leading-relaxed mb-5 line-clamp-2 font-medium">
              {project.seoDescription || project.summary}
            </p>

            {impactMetrics && impactMetrics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {impactMetrics.slice(0, 2).map((metric, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300"
                  >
                    <ArrowTrendingUpIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{metric}</span>
                  </span>
                ))}
              </div>
            )}

            {/* TECH */}
            {/* TECH */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.12,
                  },
                },
              }}
              className="flex flex-wrap gap-2 mb-8 sm:mb-10"
            >
              {project.technologies
                ?.filter(Boolean)
                .slice(0, 4)
                .map((tech) => (
                  <motion.div
                    key={tech._id}
                    variants={{
                      hidden: {
                        opacity: 0,
                        y: 20,
                        scale: 0.9,
                      },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      },
                    }}
                    transition={{
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{
                      y: -4,
                      scale: 1.04,
                      borderColor: "rgba(255,255,255,0.15)",
                      backgroundColor: "rgba(255,255,255,0.06)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    className="bg-white/[0.03] backdrop-blur-md border border-white/5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-2 cursor-pointer transition-all duration-300"
                  >
                    {tech.image && (
                      <motion.div
                        initial={{ opacity: 0, rotate: -10, scale: 0.8 }}
                        whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        className="relative w-3 h-3 sm:w-3.5 sm:h-3.5"
                      >
                        <Image
                          src={urlFor(tech.image).width(64).auto("format").url()}
                          alt=""
                          fill
                          unoptimized
                          sizes="16px"
                          className="object-contain opacity-60"
                        />
                      </motion.div>
                    )}

                    <span className="text-[9px] sm:text-[10px] text-white/40 font-bold uppercase tracking-widest">
                      {tech.title}
                    </span>
                  </motion.div>
                ))}
            </motion.div>

            {/* ACTIONS */}
            <div className="mt-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-6">
              {link.note && (
                <p className="text-xs leading-relaxed text-white/50">
                  {link.kind === "private" ? "No public link" : link.label}
                </p>
              )}

              {caseStudyHref && !link.note && (
                <Link
                  href={caseStudyHref}
                  className="group/btn flex w-fit items-center gap-2 whitespace-nowrap rounded-sm text-white/60 transition-colors duration-300 hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
                >
                  <span className="border-b border-white/10 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors duration-300 group-hover/btn:border-blue-400">
                    View Case Study
                  </span>
                  <ArrowRightIcon
                    className="-mt-1 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                    aria-hidden
                  />
                </Link>
              )}

              <ProjectLinkButton
                link={link}
                title={project.title}
                slug={project.slug?.current}
                size="card"
              />

              {caseStudyHref && link.note && (
                <Link
                  href={caseStudyHref}
                  className="group/btn inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-all duration-300 hover:border-blue-400/50 hover:bg-white/10 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
                >
                  Read Case Study
                  <ArrowRightIcon
                    className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default ProjectCard;
