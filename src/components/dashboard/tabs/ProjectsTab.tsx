import type { Project } from "../../../types/dashboard.types";

interface ProjectsTabProps {
    projectsList: Project[];
    onOpenProject: (p: Project) => void;
}

export default function ProjectsTab({ projectsList, onOpenProject }: ProjectsTabProps) {
    return (
        <div className="space-y-8">
            <div className="border-b border-[#EBE6DD] pb-5">
                <h1 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Active Architectural Blueprints</h1>
                <p className="text-xs text-[#9A938A] mt-1">Review, monitor, and configure active building envelopes and interior plans.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {projectsList.map(p => (
                    <div key={p.id} className="bg-white border border-[#EBE6DD] rounded-2xl overflow-hidden shadow-sm flex flex-col h-72 hover:shadow-md transition-all">
                        <div className="relative h-32 bg-stone-100"><img src={p.image} alt={p.name} className="w-full h-full object-cover" /></div>
                        <div className="p-5 flex-grow flex flex-col justify-between">
                            <div>
                                <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#3D3A36] truncate">{p.name}</h4>
                                <p className="text-[10px] text-[#C5A880] font-mono uppercase tracking-wider mt-0.5">{p.type} • {p.style}</p>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#FAF8F5] mt-3">
                                <span className="text-[10px] font-mono text-zinc-500 uppercase">Progress: {p.progress}%</span>
                                <button onClick={() => onOpenProject(p)} className="px-4 py-1.5 bg-[#C5A880] text-white text-[11px] font-medium tracking-wide uppercase rounded-lg">Open Design</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}