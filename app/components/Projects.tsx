"use client";

import { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { AnimatePresence, motion } from "framer-motion";
import { useProjectCarousel } from "@/app/hooks/useProjectCarousel";
import ProjectCard from "./ProjectCard";
import ProjectFilterBar from "./ProjectFilterBar";
import ProjectNav from "./ProjectNav";

type ProjectsProps = {
  projects: PROJECTS_QUERY_RESULT;
};

function Projects({ projects }: ProjectsProps) {
  const {
    scrollRef,
    currentIndex,
    isPaused,
    setIsPaused,
    cardsPerView,
    progressKey,
    selectedTech,
    techOptions,
    filteredProjects,
    canScroll,
    handleSelectTech,
    scrollToProject,
    handleScroll,
    handleNext,
    handlePrev,
  } = useProjectCarousel(projects);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
      viewport={{ once: true }}
      className="relative flex flex-col items-center justify-center w-full min-h-screen overflow-hidden py-32"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
        <div className="absolute top-1/2 right-1/4 w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="mb-12 text-center w-full px-4">
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="uppercase tracking-[0.5em] text-white/50 text-[10px] md:text-xs font-bold mb-3"
        >
          Portfolio
        </motion.p>
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40"
        >
          Selected <span className="text-blue-500/80">Case Studies</span>
        </motion.h2>
      </div>

      <ProjectFilterBar
        technologies={techOptions}
        selectedTech={selectedTech}
        totalCount={projects.length}
        onSelectTech={handleSelectTech}
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-10">
        {canScroll && <ProjectNav onPrev={handlePrev} onNext={handleNext} />}

        {filteredProjects.length === 0 ? (
          <div className="max-w-lg mx-auto my-12 rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur-2xl">
            <p className="text-sm text-white/70 mb-4">
              No projects are tagged with{" "}
              <strong className="text-white">{selectedTech}</strong> yet.
            </p>
            <button
              type="button"
              onClick={() => handleSelectTech(null)}
              className="rounded-full border border-blue-400/35 bg-blue-600/20 px-5 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30 transition-colors cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex w-full overflow-x-scroll snap-x snap-mandatory scroll-smooth py-10 scrollbar-thin scrollbar-track-slate-900/20 scrollbar-thumb-blue-500/20 hover:scrollbar-thumb-blue-500/40"
            >
              {filteredProjects.map((project, i) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  cardsPerView={cardsPerView}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {canScroll && (
        <div className="flex flex-col items-center gap-4 mt-12 z-20">
          <div className="flex justify-center gap-3">
            {filteredProjects
              .slice(0, Math.max(1, filteredProjects.length - cardsPerView + 1))
              .map((project, i) => (
                <button
                  key={project._id}
                  onClick={() => scrollToProject(i)}
                  aria-label={`Go to project ${i + 1}`}
                  className="relative flex items-center justify-center cursor-pointer"
                >
                  {i === currentIndex && (
                    <motion.div
                      layoutId="activeDot"
                      className="absolute inset-0 rounded-full bg-blue-500/30"
                      animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  <motion.div
                    animate={{
                      width: i === currentIndex ? 40 : 8,
                      backgroundColor:
                        i === currentIndex
                          ? "rgb(59,130,246)"
                          : "rgba(255,255,255,0.1)",
                    }}
                    transition={{ duration: 0.4 }}
                    className="h-1 rounded-full"
                  />
                </button>
              ))}
          </div>

          <div className="h-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!isPaused ? (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-24 h-px bg-white/10 rounded-full overflow-hidden"
                >
                  <motion.div
                    key={progressKey}
                    className="h-full bg-blue-500/60 origin-left"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 6, ease: "linear" }}
                  />
                </motion.div>
              ) : (
                <motion.p
                  key="paused"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="text-[9px] uppercase tracking-[0.3em] text-white/20 font-bold"
                >
                  Autoplay paused
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.section>
  );
}

export default Projects;
