"use client";

type TechFilterOption = {
  name: string;
  count: number;
};

type ProjectFilterBarProps = {
  technologies: TechFilterOption[];
  selectedTech: string | null;
  totalCount: number;
  onSelectTech: (tech: string | null) => void;
};

export default function ProjectFilterBar({
  technologies,
  selectedTech,
  totalCount,
  onSelectTech,
}: ProjectFilterBarProps) {
  if (technologies.length === 0 && !selectedTech) return null;

  const isSelectedInTopList = Boolean(
    selectedTech &&
      technologies.some(
        (tech) => tech.name.toLowerCase() === selectedTech.toLowerCase()
      )
  );

  return (
    <div
      role="group"
      aria-label="Filter projects by technology"
      className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto px-4 mb-10"
    >
      <button
        type="button"
        aria-pressed={selectedTech === null}
        onClick={() => onSelectTech(null)}
        className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest border transition-all cursor-pointer ${
          selectedTech === null
            ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/30"
            : "bg-white/[0.03] border-white/10 text-white/60 hover:border-white/25 hover:text-white"
        }`}
      >
        All ({totalCount})
      </button>

      {selectedTech && !isSelectedInTopList && (
        <button
          type="button"
          aria-pressed={true}
          onClick={() => onSelectTech(null)}
          className="px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest border bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/30 transition-all cursor-pointer"
        >
          {selectedTech} ×
        </button>
      )}

      {technologies.map((tech) => {
        const isActive = Boolean(
          selectedTech && selectedTech.toLowerCase() === tech.name.toLowerCase()
        );
        return (
          <button
            key={tech.name}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectTech(isActive ? null : tech.name)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest border transition-all cursor-pointer ${
              isActive
                ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/30"
                : "bg-white/[0.03] border-white/10 text-white/55 hover:border-blue-400/40 hover:text-white"
            }`}
          >
            {tech.name} ({tech.count})
          </button>
        );
      })}
    </div>
  );
}
