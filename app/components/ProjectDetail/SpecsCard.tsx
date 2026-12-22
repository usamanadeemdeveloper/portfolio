import { ArrowTrendingUpIcon } from "@heroicons/react/24/outline";
import ProjectCompany from "@/app/components/ProjectCompany";
import { PROJECT_BY_SLUG_QUERY_RESULT } from "@/sanity.types";

type Props = {
  project: NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;
};

export default function SpecsCard({ project }: Props) {
  const impactMetrics = project.impactMetrics?.filter(Boolean);

  if (
    !project.associatedWith &&
    !project.coreTech &&
    !project.year &&
    !project.platform &&
    (!impactMetrics || impactMetrics.length === 0)
  ) {
    return null;
  }

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-bold text-white/30 uppercase tracking-[0.2em]">
        Project Specs
      </h3>

      <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 space-y-6">
        {project.associatedWith && (
          <div>
            <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-2">
              Associated With
            </p>
            <ProjectCompany
              company={project.associatedWith}
              size="md"
              hasVisibleLabel
            />
          </div>
        )}

        {project.coreTech && (
          <div>
            <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-1">
              Core Tech
            </p>
            <p className="text-white/80 font-bold">{project.coreTech}</p>
          </div>
        )}

        {project.year && (
          <div>
            <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-1">
              Year
            </p>
            <p className="text-white/80 font-bold">{project.year}</p>
          </div>
        )}

        {project.platform && (
          <div>
            <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold mb-1">
              Platform
            </p>
            <p className="text-white/80 font-bold">{project.platform}</p>
          </div>
        )}

        {impactMetrics && impactMetrics.length > 0 && (
          <div className="pt-2 border-t border-white/5 space-y-3">
            <p className="text-[10px] text-blue-400/80 uppercase tracking-widest font-bold">
              Impact &amp; Outcomes
            </p>
            <ul className="space-y-2">
              {impactMetrics.map((metric, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-white/80"
                >
                  <ArrowTrendingUpIcon className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                  <span>{metric}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
