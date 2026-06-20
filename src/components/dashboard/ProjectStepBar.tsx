import { Fragment } from "react";
import { ArrowLeft } from "lucide-react";
import { STEPS } from "../../constants/dashboard.constants";
import type { Project, ProjectStep } from "../../types/dashboard.types";

interface ProjectStepBarProps {
    activeProject: Project;
    projectStep: ProjectStep;
    onBack: () => void;
    onStepClick: (step: ProjectStep) => void;
}

export default function ProjectStepBar({
    activeProject, projectStep, onBack, onStepClick,
}: ProjectStepBarProps) {
    const stepOrder = STEPS.map(s => s.id);
    const currIdx = stepOrder.indexOf(projectStep);

    return (
        <div className="bg-white border-b border-[#EBE6DD] py-4 px-6 lg:px-12">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button onClick={onBack}
                        className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#EBE6DD] text-[11px] font-medium text-[#7B746C] hover:text-[#3D3A36] flex items-center gap-1.5 transition-colors group">
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                        <span>Dashboard</span>
                    </button>
                    <div className="border-l border-stone-200 pl-3">
                        <h2 className="font-serif text-[15px] font-bold text-[#3D3A36] tracking-wide truncate max-w-xs">{activeProject.name}</h2>
                        <p className="text-[10px] text-[#C5A880] font-sans italic tracking-wide">{activeProject.type}</p>
                    </div>
                </div>
                <div className="flex items-center overflow-x-auto pb-1 md:pb-0 gap-1.5 scrollbar-thin">
                    {STEPS.map((st, idx) => {
                        const stepIdx = stepOrder.indexOf(st.id);
                        const isPassed = stepIdx < currIdx;
                        const isCurrent = projectStep === st.id;
                        return (
                            <Fragment key={st.id}>
                                {idx > 0 && <span className="text-[#D3C9BE] text-xs">→</span>}
                                <button onClick={() => onStepClick(st.id as ProjectStep)}
                                    className={`text-[11px] px-3 py-1 rounded-full whitespace-nowrap transition-all font-medium ${isCurrent ? "bg-[#C5A880] text-white shadow-sm"
                                        : isPassed ? "text-[#C5A880] bg-[#FAF6EE] font-bold"
                                            : "text-[#9A938A] hover:text-[#3D3A36]"
                                        }`}>
                                    <span className="font-mono text-[9px] mr-1 opacity-70">0{idx + 1}</span>{st.label}
                                </button>
                            </Fragment>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}