import { CheckCircle2 } from "lucide-react";
import { SHOWROOM_PALETTES } from "../../../constants/dashboard.constants";

interface LibraryTabProps {
    activePalette: typeof SHOWROOM_PALETTES[number];
    setActivePalette: (p: typeof SHOWROOM_PALETTES[number]) => void;
}

export default function LibraryTab({ activePalette, setActivePalette }: LibraryTabProps) {
    return (
        <div className="space-y-8">
            <div className="border-b border-[#EBE6DD] pb-5">
                <h1 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Atelier Showroom & Material Studio</h1>
                <p className="text-xs text-[#9A938A] mt-1">Discover custom-textured palettes, designer furniture chips, and flooring timber boards.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 bg-white border border-[#EBE6DD] p-6 rounded-2xl space-y-4">
                    <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Custom Palette Chips</span>
                    <div className="space-y-2.5 pt-2">
                        {SHOWROOM_PALETTES.map(shw => (
                            <button key={shw.name} onClick={() => setActivePalette(shw)}
                                className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${activePalette.name === shw.name ? "border-[#C5A880] bg-[#FAF6EE]" : "border-[#EBE6DD]/60 hover:bg-[#FAF8F5]"
                                    }`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded-full border border-stone-200" style={{ backgroundColor: shw.secondary }} />
                                    <div className="text-left">
                                        <span className="text-xs font-semibold text-[#3D3A36] block">{shw.name}</span>
                                        <span className="text-[10px] text-zinc-500">{shw.text}</span>
                                    </div>
                                </div>
                                <CheckCircle2 className={`w-4 h-4 ${activePalette.name === shw.name ? "text-[#C5A880]" : "text-stone-300"}`} />
                            </button>
                        ))}
                    </div>
                </div>
                <div className="lg:col-span-7 bg-white border border-[#EBE6DD] p-6 rounded-2xl flex flex-col min-h-[300px]" style={{ backgroundColor: activePalette.primary }}>
                    <div className="space-y-3">
                        <span className="text-[9.5px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Micro-Ambient Mood Room Preview</span>
                        <h3 className="font-serif text-lg text-stone-800 tracking-wide">Atmosphere mapped to <span className="underline italic text-[#C5A880]">{activePalette.name}</span></h3>
                        <p className="text-xs leading-relaxed text-stone-600 max-w-md">Luminosity is soft and cozy; shadows adopt organic undertones for peaceful afternoon reflections.</p>
                    </div>
                    <div className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-stone-200/50 flex flex-wrap gap-4 items-center justify-between mt-6 text-xs text-stone-700">
                        <div className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: activePalette.secondary }} />
                            <span>Luster Level: <strong>Smooth Matte</strong></span>
                        </div>
                        <span>Light Reflectivity: <strong>72 LRV</strong></span>
                    </div>
                </div>
            </div>
        </div>
    );
}