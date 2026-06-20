import { Plus, Search, Sparkles } from "lucide-react";
import { STYLE_PRESETS } from "../../../data/dashboardData";
import type { Project } from "../../../types/dashboard.types";

interface DashboardTabProps {
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    projectsList: Project[];
    selectedStyleId: string;
    setSelectedStyleId: (id: string) => void;
    onCreateNewProject: () => void;
    onOpenProject: (p: Project) => void;
}

export default function DashboardTab({
    searchQuery, setSearchQuery, projectsList,
    selectedStyleId, setSelectedStyleId,
    onCreateNewProject, onOpenProject,
}: DashboardTabProps) {
    return (
        <div className="space-y-10">
            {/* Hero */}
            <div className="relative overflow-hidden bg-cover bg-center rounded-3xl p-8 sm:p-12 text-stone-100 flex flex-col justify-end min-h-[280px]"
                style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.4),rgba(0,0,0,0.55)),url('https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1600')` }}>
                <div className="absolute top-6 left-6 inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-full">
                    <Sparkles className="w-3.5 h-3.5 text-[#E9DCC9]" />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#E9DCC9]">Premium Concierge Workspace</span>
                </div>
                <div className="space-y-3 max-w-xl">
                    <h1 className="font-serif text-3xl sm:text-4xl text-white font-normal uppercase leading-tight tracking-wide">
                        Welcome to elegant architectural design,{" "}
                        <span className="italic block font-serif text-[#E9DCC9] lowercase font-normal capitalize">Dilip</span>
                    </h1>
                    <p className="text-stone-300 text-xs leading-relaxed font-sans font-light">
                        Transform raw blueprint schemas into photorealistic 3D sanctuaries.
                    </p>
                    <div className="flex items-center gap-2 max-w-md bg-white/95 backdrop-blur-sm border border-stone-200 rounded-xl p-1.5 pl-3 shadow-lg mt-4">
                        <Search className="w-4 h-4 text-[#C5A880]" />
                        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search master suite plans, scandinavian layouts..."
                            className="w-full bg-transparent outline-none text-xs text-[#3D3A36]" />
                        <button onClick={onCreateNewProject}
                            className="px-5 py-2 bg-[#C5A880] text-white rounded-lg text-xs font-medium uppercase tracking-wider hover:bg-neutral-800 transition-colors">
                            Draft AI
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-[#3D3A36] uppercase tracking-wider">Your Dream Draft Projects</h3>
                            <p className="text-[#9A938A] text-xs">Open customized space layout boards instantly.</p>
                        </div>
                        <button onClick={onCreateNewProject}
                            className="px-5 py-2 rounded-full border border-[#C5A880]/30 hover:bg-[#FAF6EE] text-[#C5A880] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors">
                            <Plus className="w-4 h-4" /><span>Create New Project</span>
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* New project card */}
                        <div onClick={onCreateNewProject}
                            className="border-2 border-dashed border-[#C5A880]/20 hover:border-[#C5A880] hover:bg-white bg-transparent transition-all p-8 rounded-2xl flex flex-col justify-between text-left cursor-pointer min-h-[220px]">
                            <div className="w-10 h-10 bg-[#FAF6EE] border border-[#E9DCC9] rounded-full flex items-center justify-center text-[#C5A880] mb-4">
                                <Plus className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="font-serif text-[#C5A880] text-lg font-semibold block">Create Custom Retreat</span>
                                <p className="text-xs text-[#9A938A] font-sans mt-1">Upload blueprint, draft hand-drawn lines, or copy layout formats.</p>
                            </div>
                            <span className="text-[10px] font-bold text-[#3D3A36] uppercase tracking-wider flex items-center gap-1 mt-4">Start Designing Workspace →</span>
                        </div>
                        {/* Project cards */}
                        {projectsList.map(p => (
                            <div key={p.id}
                                className="bg-white rounded-2xl border border-[#EBE6DD] overflow-hidden flex flex-col justify-between min-h-[220px] hover:shadow-[0_12px_45px_rgba(197,168,128,0.12)] transition-all group">
                                <div className="relative h-24 overflow-hidden bg-stone-100">
                                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <span className="absolute bottom-2 left-2 bg-white/95 px-2.5 py-0.5 rounded-full text-[9px] font-mono text-[#C5A880] uppercase tracking-wider border border-stone-100">{p.style} preset</span>
                                </div>
                                <div className="p-5 flex-grow flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-serif text-sm font-bold text-[#3D3A36] uppercase truncate">{p.name}</h4>
                                            <span className="text-[10px] text-stone-400 font-mono italic">{p.date}</span>
                                        </div>
                                        <p className="text-[#9A938A] text-[11px] mt-0.5">{p.type}</p>
                                        <p className="text-[#7B746C] text-[10.5px] italic mt-1.5 line-clamp-1">"{p.notes}"</p>
                                    </div>
                                    <div className="pt-3 border-t border-[#FAF8F5] mt-3 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-mono uppercase text-[#9A938A] tracking-wider">Status: {p.status}</span>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <span className="text-[11px] font-semibold text-[#3D3A36]">{p.progress}%</span>
                                                <div className="w-14 h-1 bg-stone-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-[#C5A880] rounded-full" style={{ width: `${p.progress}%` }} />
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={() => onOpenProject(p)}
                                            className="px-4 py-1.5 bg-[#C5A880] text-white text-[11px] font-medium tracking-wide uppercase rounded-lg hover:bg-[#3D3A36] transition-colors">
                                            Open Project
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    {/* Style presets */}
                    <div className="bg-white p-6 rounded-2xl border border-[#EBE6DD] space-y-4">
                        <div className="flex items-center justify-between border-b border-[#FAF8F5] pb-3">
                            <h4 className="font-serif text-sm uppercase tracking-wider font-bold text-[#3D3A36]">Luxury Style Presets</h4>
                            <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Showroom</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 pt-1.5">
                            {STYLE_PRESETS.map((preset: any) => (
                                <button key={preset.id} onClick={() => setSelectedStyleId(preset.id)}
                                    className={`p-3 rounded-xl border text-left transition-all ${selectedStyleId === preset.id
                                        ? "bg-[#FAF6EE] border-[#C5A880] text-[#3D3A36]"
                                        : "bg-[#FAF8F5] border-[#EBE6DD]/60 text-stone-500 hover:border-[#D9CBB6]"
                                        }`}>
                                    <span className="text-xs font-serif font-bold uppercase tracking-wider block text-[#C5A880] truncate">{preset.id}</span>
                                    <span className="text-[9px] text-[#9A938A] block leading-snug mt-0.5 line-clamp-2">{preset.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* AI tips */}
                    <div className="bg-gradient-to-br from-[#FAF6EE] to-[#F1ECE1] p-6 rounded-2xl border border-[#EBE6DD] space-y-4">
                        <div className="flex items-center gap-2 text-[#C5A880]">
                            <Sparkles className="w-4 h-4" />
                            <span className="text-[10px] font-mono uppercase tracking-widest font-bold">Personal Design Assistant</span>
                        </div>
                        <h4 className="font-serif text-sm text-[#3D3A36] uppercase font-bold tracking-wide">Spatial Optimization Hints</h4>
                        <div className="space-y-3 pt-2 text-xs text-[#7B746C]">
                            <div className="p-2.5 bg-white rounded-lg flex items-start gap-2 border border-stone-200/50">
                                <span className="text-[#C5A880] text-sm">•</span>
                                <p className="leading-snug">North facing living rooms reflect colder shades; balance with <strong>Organic Sage</strong> or custom terracotta wash.</p>
                            </div>
                            <div className="p-2.5 bg-white rounded-lg flex items-start gap-2 border border-stone-200/50">
                                <span className="text-[#C5A880] text-sm">•</span>
                                <p className="leading-snug">Spreading linear reading pendants on master suites raises comfort profile ratios up to 40%.</p>
                            </div>
                        </div>
                        <button onClick={onCreateNewProject}
                            className="w-full py-2 bg-white hover:bg-[#FAF8F5] border border-[#E9DCC9] rounded-xl text-xs font-mono tracking-wider font-bold text-[#C5A880] uppercase transition-colors shadow-sm">
                            GENERATE CUSTOM STYLE BOARD
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}