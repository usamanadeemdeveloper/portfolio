"use client";

import { EXPERIENCE_QUERY_RESULT } from "@/sanity.types";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import ExperienceCard from "./ExperienceCard";
import { useTechFilter } from "./TechFilterContext";

type Props = {
  experiences: EXPERIENCE_QUERY_RESULT;
};

function WorkExperience({ experiences }: Props) {
  const { selectedTech, clearTech } = useTechFilter();

  // Sort experiences by date (descending)
  const sortedExperiences = [...experiences].sort((a, b) => {
    return (
      new Date(b.dateStarted ?? "").getTime() -
      new Date(a.dateStarted ?? "").getTime()
    );
  });

  const matchingCount = selectedTech
    ? sortedExperiences.filter((exp) =>
        exp.technologies?.some(
          (tech) =>
            tech?.title?.trim().toLowerCase() === selectedTech.toLowerCase()
        )
      ).length
    : 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="relative flex flex-col min-h-screen max-w-7xl px-6 md:px-10 mx-auto justify-center items-center py-32 overflow-hidden"
    >
      {/* Static Blue Atmosphere */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center w-full">
        <div className="mb-16 md:mb-20 text-center w-full px-4">
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="uppercase tracking-[0.5em] text-white/50 text-[10px] md:text-xs font-bold mb-3"
          >
            Journey
          </motion.p>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40"
          >
            Professional <span className="text-blue-500/80">Experience</span>
          </motion.h2>

          {selectedTech && (
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-blue-400/35 bg-blue-600/15 px-4 py-1.5 text-xs text-blue-200">
              <span>
                Highlighting{" "}
                <strong className="text-white">{matchingCount}</strong>{" "}
                {matchingCount === 1 ? "role" : "roles"} using{" "}
                <strong className="text-white">{selectedTech}</strong>
              </span>
              <button
                type="button"
                onClick={clearTech}
                aria-label="Clear technology filter"
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative w-full flex flex-col items-center">
          {/* Timeline line that draws down */}
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 top-0 w-px bg-gradient-to-b from-blue-500/40 via-blue-500/10 to-transparent origin-top hidden lg:block"
            initial={{ scaleY: 0, height: "100%" }}
            whileInView={{ scaleY: 1, height: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          />

          <div className="w-full space-y-16 flex flex-col items-center">
            {sortedExperiences.map((experience, index) => (
              <motion.div
                key={experience._id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1,
                  delay: index * 0.15,
                  ease: [0.16, 1, 0.3, 1],
                }}
                viewport={{ once: true }}
                className="w-full flex justify-center"
              >
                <ExperienceCard experience={experience} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export default WorkExperience;
