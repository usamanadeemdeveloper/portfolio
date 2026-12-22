"use client";

import { SKILLS_QUERY_RESULT } from "@/sanity.types";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import Link from "next/link";
import Skill from "./Skill";
import { useTechFilter } from "./TechFilterContext";

type SkillsProps = {
  skills: SKILLS_QUERY_RESULT;
};

function Skills({ skills }: SkillsProps) {
  const { selectedTech, clearTech } = useTechFilter();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
      viewport={{ once: true }}
      className="relative min-h-screen max-w-7xl mx-auto px-6 md:px-10 flex flex-col justify-center items-center py-32 overflow-hidden"
    >
      {/* Dynamic Background Atmosphere */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="mb-16 md:mb-20 text-center w-full">
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="uppercase tracking-[0.5em] text-white/50 text-[10px] md:text-xs font-bold mb-3"
        >
          Expertise
        </motion.p>
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40"
        >
          Technical <span className="text-blue-500/80">Toolkit</span>
        </motion.h2>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 min-h-[34px]">
          {selectedTech ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-blue-400/35 bg-blue-600/15 px-4 py-1.5 text-xs text-blue-200">
              <span>
                Active Stack Filter:{" "}
                <strong className="text-white">{selectedTech}</strong>
              </span>
              <span className="text-white/25">·</span>
              <Link
                href="/#experience"
                className="font-semibold text-blue-300 hover:text-white transition-colors"
              >
                Experience ↑
              </Link>
              <Link
                href="/#projects"
                className="font-semibold text-blue-300 hover:text-white transition-colors"
              >
                Projects ↓
              </Link>
              <button
                type="button"
                onClick={clearTech}
                aria-label="Reset technology filter"
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-white/40">
              Click any skill to highlight matching roles &amp; filter projects
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-8 gap-y-16 sm:gap-x-12 sm:gap-y-20 w-full max-w-6xl">
        {skills.map((skill, index) => (
          <motion.div
            key={skill._id}
            initial={{
              opacity: 0,
              x: index % 2 === 0 ? -40 : 40,
            }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.6,
              delay: index * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            viewport={{ once: true }}
          >
            <Skill skill={skill} />
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

export default Skills;
