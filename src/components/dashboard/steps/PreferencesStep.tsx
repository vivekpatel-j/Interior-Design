import { motion } from "motion/react";
import {
    MapPin, Lock, Sparkles, Sofa, Armchair, Layers, Sun, Moon, Droplets,
    Edit3, Loader2, Check, ArrowRight,
} from "lucide-react";
import {
    AESTHETIC_STYLES, ROOM_WALL_FINISHES, DEFAULT_ROOM_CONFIG,
} from "../../../constants/dashboard.constants";
import { GEMINI_API_KEY } from "../../../lib/geminiApi";
import type { RoomConfig, RoomListItem, TimeOfDay, GeneratedRoomImages } from "../../../types/dashboard.types";

interface PreferencesStepProps {
    location: string;
    aestheticStyle: string;
    setAestheticStyle: (id: string) => void;
    furnished: boolean;
    setFurnished: (v: boolean) => void;
    globalTimeOfDay: TimeOfDay;
    setGlobalTimeOfDay: (v: TimeOfDay) => void;
    setIsDayMode: (v: boolean) => void;
    globalWallFinish: string;
    setGlobalWallFinish: (v: string) => void;
    applyGlobalWall: () => void;
    allRooms: RoomListItem[];
    roomConfigs: Record<string, RoomConfig>;
    setEditingRoom: (r: { id: string; name: string } | null) => void;
    generatingImages: boolean;
    generationProgress: number;
    generationLabel: string;
    generatedImages: Record<string, GeneratedRoomImages>;
    onGenerateAllRoomImages: () => void;
}

export default function PreferencesStep({
    location, aestheticStyle, setAestheticStyle, furnished, setFurnished,
    globalTimeOfDay, setGlobalTimeOfDay, setIsDayMode,
    globalWallFinish, setGlobalWallFinish, applyGlobalWall,
    allRooms, roomConfigs, setEditingRoom,
    generatingImages, generationProgress, generationLabel, generatedImages,
    onGenerateAllRoomImages,
}: PreferencesStepProps) {
    return (
        <motion.div key="step-preferences" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">
            <div className="border-b border-[#EBE6DD] pb-5">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold">Step 04 • Design Preferences</span>
                <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36] mt-1">Configure Your Interior Vision</h2>
                <p className="text-xs text-[#9A938A] mt-1">Set global preferences that define the AI-generated designs for all rooms. Fine-tune each room individually below.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ── LEFT: Global settings ── */}
                <div className="space-y-5">

                    {/* Location — locked */}
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[#C5A880]" />
                                <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Location</span>
                            </div>
                            <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#C5A880] bg-[#FAF6EE] border border-[#E9DCC9]/50 px-2 py-0.5 rounded-full">
                                <Lock className="w-2.5 h-2.5" /> Default & Locked
                            </span>
                        </div>
                        <div className="flex items-center gap-3 bg-[#FAF8F5] border border-[#EBE6DD] rounded-xl px-4 py-3">
                            <div className="w-8 h-8 rounded-full bg-[#E9DCC9] flex items-center justify-center flex-shrink-0">
                                <MapPin className="w-4 h-4 text-[#C5A880]" />
                            </div>
                            <div>
                                <span className="font-semibold text-sm text-[#3D3A36] block">{location}</span>
                                <span className="text-[10px] text-stone-400 font-mono">Climate & sunlight context applied to renders</span>
                            </div>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">Location informs day/night lighting angles, sunlight quality, and climate-appropriate materials in AI renders.</p>
                    </div>

                    {/* Aesthetic Style — locked after selection, applies globally */}
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#C5A880]" />
                                <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Aesthetic Style</span>
                            </div>
                            <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#C5A880] bg-[#FAF6EE] border border-[#E9DCC9]/50 px-2 py-0.5 rounded-full">
                                <Lock className="w-2.5 h-2.5" /> Applies to all rooms
                            </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {AESTHETIC_STYLES.map(s => (
                                <button key={s.id} onClick={() => setAestheticStyle(s.id)}
                                    className={`p-3 rounded-xl border text-left transition-all ${aestheticStyle === s.id
                                        ? "border-[#C5A880] bg-[#FAF6EE] shadow-sm"
                                        : "border-[#EBE6DD] hover:border-[#D9CBB6] bg-[#FAF8F5]"
                                        }`}>
                                    <span className={`text-xs font-serif font-bold uppercase tracking-wide block ${aestheticStyle === s.id ? "text-[#C5A880]" : "text-[#7B746C]"}`}>{s.label}</span>
                                    <span className="text-[9px] text-stone-400 mt-0.5 block leading-snug">{s.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Furnishing toggle */}
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <Sofa className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Furnishing</span>
                        </div>
                        <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-xl">
                            <button onClick={() => setFurnished(true)}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${furnished ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                                <Armchair className="w-3.5 h-3.5" /> Fully Furnished
                            </button>
                            <button onClick={() => setFurnished(false)}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${!furnished ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                                <Layers className="w-3.5 h-3.5" /> Unfurnished Shell
                            </button>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">
                            {furnished ? "AI renders will include premium furniture, decor, and styling." : "AI renders show raw architectural space — walls, floors, ceiling only."}
                        </p>
                    </div>

                    {/* Day / Night */}
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <Sun className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Default View Time</span>
                        </div>
                        <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-xl">
                            <button onClick={() => { setGlobalTimeOfDay("day"); setIsDayMode(true); }}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${globalTimeOfDay === "day" ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                                <Sun className="w-3.5 h-3.5" /> Daytime
                            </button>
                            <button onClick={() => { setGlobalTimeOfDay("night"); setIsDayMode(false); }}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${globalTimeOfDay === "night" ? "bg-[#3D3A36] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                                <Moon className="w-3.5 h-3.5" /> Nighttime
                            </button>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">Both day & night renders are generated. This sets the initial display view.</p>
                    </div>

                    {/* Global Wall Finish */}
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Droplets className="w-4 h-4 text-[#C5A880]" />
                                <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Global Wall Finish</span>
                            </div>
                            <button onClick={applyGlobalWall}
                                className="text-[9px] font-mono uppercase tracking-wider text-[#C5A880] border border-[#C5A880]/30 px-2 py-0.5 rounded hover:bg-[#FAF6EE] transition-colors">
                                Apply to all rooms
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {ROOM_WALL_FINISHES.map(f => (
                                <button key={f} onClick={() => setGlobalWallFinish(f)}
                                    className={`py-2 px-3 rounded-xl border text-[10px] font-medium text-left transition-all ${globalWallFinish === f
                                        ? "border-[#C5A880] bg-[#FAF6EE] text-[#3D3A36] font-bold"
                                        : "border-[#EBE6DD] text-stone-500 hover:border-[#D9CBB6]"
                                        }`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── RIGHT: Per-room customization ── */}
                <div className="space-y-5">
                    <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <Edit3 className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Per-Room Customization</span>
                        </div>
                        <p className="text-[10px] text-stone-400 font-mono mb-4">Each room inherits global settings. Click Edit to override individually.</p>
                        <div className="space-y-3">
                            {allRooms.map((room, i) => {
                                const config = roomConfigs[room.id] ?? DEFAULT_ROOM_CONFIG;
                                return (
                                    <div key={room.id}
                                        className="border border-[#EBE6DD] rounded-xl p-4 bg-[#FAF8F5] flex items-start justify-between gap-3 hover:border-[#D9CBB6] transition-all">
                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                            <div className="w-8 h-8 rounded-full bg-[#E9DCC9] border border-[#D9CBB6] flex items-center justify-center flex-shrink-0 text-[11px] font-mono font-bold text-[#7B746C]">{i + 1}</div>
                                            <div className="flex-1 min-w-0">
                                                <span className="font-serif text-xs font-bold uppercase tracking-wide text-[#3D3A36] block truncate">{room.name}</span>
                                                <div className="mt-1.5 flex flex-wrap gap-1">
                                                    <span className="text-[9px] bg-white border border-[#EBE6DD] text-stone-500 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">{config.wallFinish}</span>
                                                    <span className="text-[9px] bg-white border border-[#EBE6DD] text-stone-500 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">{config.lightingMood}</span>
                                                </div>
                                                {config.extras.length > 0 && (
                                                    <div className="mt-1 flex flex-wrap gap-1">
                                                        {config.extras.slice(0, 3).map(e => (
                                                            <span key={e} className="text-[8px] bg-[#FAF6EE] border border-[#E9DCC9]/50 text-[#C5A880] px-1.5 py-0.5 rounded-full font-mono">{e}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <button onClick={() => setEditingRoom({ id: room.id, name: room.name })}
                                            className="flex-shrink-0 px-3 py-1.5 border border-[#C5A880]/40 text-[#C5A880] hover:bg-[#FAF6EE] rounded-lg text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 transition-colors">
                                            <Edit3 className="w-3 h-3" /> Edit
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Generation summary */}
                    <div className="bg-gradient-to-br from-[#FAF6EE] to-[#F1ECE1] border border-[#EBE6DD] p-5 rounded-2xl">
                        <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-widest font-bold block mb-3">Generation Summary</span>
                        <div className="space-y-2 text-xs text-stone-600 font-mono">
                            <div className="flex justify-between"><span>Style:</span><strong className="text-[#3D3A36] uppercase">{aestheticStyle}</strong></div>
                            <div className="flex justify-between"><span>Location:</span><strong className="text-[#3D3A36]">{location.split(",")[0]}</strong></div>
                            <div className="flex justify-between"><span>Furnishing:</span><strong className="text-[#3D3A36]">{furnished ? "Fully Furnished" : "Shell Only"}</strong></div>
                            <div className="flex justify-between"><span>Default View:</span><strong className="text-[#3D3A36] capitalize">{globalTimeOfDay}</strong></div>
                            <div className="flex justify-between"><span>Rooms to render:</span><strong className="text-[#3D3A36]">{allRooms.length} rooms × 2 views</strong></div>
                            <div className="flex justify-between border-t border-[#E9DCC9] pt-2 mt-1">
                                <span>Total AI renders:</span>
                                <strong className="text-[#C5A880]">{allRooms.length * 2} images</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Generate CTA */}
            <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Ready to generate AI interior renders?</h3>
                    <p className="text-xs text-stone-400 mt-1">
                        {GEMINI_API_KEY
                            ? "Gemini will create photorealistic day & night renders for each room based on your preferences."
                            : "No API key — renders will use high-quality stock fallback images."}
                    </p>
                </div>
                <button onClick={onGenerateAllRoomImages} disabled={generatingImages}
                    className="flex-shrink-0 px-8 py-3.5 bg-[#C5A880] hover:bg-[#3D3A36] disabled:opacity-60 text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow flex items-center gap-2">
                    {generatingImages
                        ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Generating…</span></>
                        : <><Sparkles className="w-4 h-4" /><span>Generate All Room Renders</span></>}
                </button>
            </div>

            {/* Generation progress */}
            {generatingImages && (
                <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#C5A880] uppercase tracking-wider font-bold">AI Render Progress</span>
                        <span className="font-mono text-sm font-bold text-[#3D3A36]">{generationProgress}%</span>
                    </div>
                    <div className="h-2 bg-[#FAF8F5] rounded-full overflow-hidden border border-[#EBE6DD]">
                        <div className="h-full bg-gradient-to-r from-[#C5A880] to-[#E9DCC9] rounded-full transition-all duration-300" style={{ width: `${generationProgress}%` }} />
                    </div>
                    <p className="text-xs text-stone-500 font-mono">{generationLabel}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {allRooms.map(room => {
                            const imgs = generatedImages[room.id];
                            const done = imgs?.day !== undefined && imgs?.day !== null;
                            return (
                                <div key={room.id} className={`p-2.5 rounded-xl border text-[10px] font-mono flex items-center gap-2 ${done ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#EBE6DD] bg-[#FAF8F5] text-stone-400"}`}>
                                    {done ? <Check className="w-3 h-3" /> : <Loader2 className="w-3 h-3 animate-spin" />}
                                    <span className="truncate">{room.name}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </motion.div>
    );
}