import { motion } from "motion/react";
import { Sun, Moon, Loader2, RefreshCw, ArrowRight, Box, CheckCircle2 } from "lucide-react";
import { DEFAULT_ROOM_CONFIG } from "../../../constants/dashboard.constants";
import { getRoomFallback } from "../../../lib/roomFallback";
import { GEMINI_API_KEY } from "../../../lib/geminiApi";
import type {
    RoomConfig,
    RoomListItem,
    GeneratedRoomImages,
    RoomHi3DModels,
} from "../../../types/dashboard.types";

interface RoomDesignStepProps {
    allRooms: RoomListItem[];
    selectedRoomId: string;
    setSelectedRoomId: (id: string) => void;
    isDayMode: boolean;
    setIsDayMode: (v: boolean) => void;
    generatedImages: Record<string, GeneratedRoomImages>;
    roomConfigs: Record<string, RoomConfig>;
    overviewPlanImage: string | null;
    aestheticStyle: string;
    furnished: boolean;
    currentRoomImg: string;
    setEditingRoom: (r: { id: string; name: string } | null) => void;
    setActiveWaypointRoom: (id: string | null) => void;
    onRegenerateRoom: (roomId: string, roomName: string) => void;
    onContinue: () => void;
    // ── 3D generation (per room) ─────────────────────────────────────────────
    room3DModels: RoomHi3DModels;
    onGenerate3D: (roomId: string) => void;
}

export default function RoomDesignStep({
    allRooms, selectedRoomId, setSelectedRoomId, isDayMode, setIsDayMode,
    generatedImages, roomConfigs, overviewPlanImage, aestheticStyle, furnished,
    currentRoomImg, setEditingRoom, setActiveWaypointRoom, onRegenerateRoom, onContinue,
    room3DModels, onGenerate3D,
}: RoomDesignStepProps) {
    const activeRoom = allRooms.find(r => r.id === selectedRoomId);
    const activeConfig = roomConfigs[selectedRoomId] ?? DEFAULT_ROOM_CONFIG;
    const active3D = room3DModels[selectedRoomId];
    const is3DBusy = !!active3D && !["idle", "success", "failed"].includes(active3D.stage);
    const has3DModel = active3D?.stage === "success" && !!active3D.modelUrl;
    const hasRoomImage = !!(generatedImages[selectedRoomId]?.day || generatedImages[selectedRoomId]?.night);

    return (
        <motion.div key="step-roomdesign" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="flex flex-col gap-3 border-b border-[#EBE6DD] pb-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold">Step 05 • AI Interior Renders</span>
                        <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36] mt-0.5">Generated Room Designs</h2>
                        <p className="text-xs text-[#9A938A]">AI-rendered interiors based on your preferences. Click any room or waypoint to view its design.</p>
                    </div>
                    <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-full text-[10px] font-mono">
                        <button onClick={() => setIsDayMode(true)} className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition-all ${isDayMode ? "bg-[#C5A880] text-white font-bold" : "text-stone-400"}`}>
                            <Sun className="w-3 h-3" /><span>Day</span>
                        </button>
                        <button onClick={() => setIsDayMode(false)} className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition-all ${!isDayMode ? "bg-[#3D3A36] text-white font-bold" : "text-stone-400"}`}>
                            <Moon className="w-3 h-3" /><span>Night</span>
                        </button>
                    </div>
                </div>

                {/* Room navbar tabs */}
                <div className="flex overflow-x-auto pb-1 gap-2 scrollbar-none">
                    {allRooms.map((room, i) => {
                        const imgs = generatedImages[room.id];
                        const hasImg = !!(imgs?.day || imgs?.night);
                        const roomModel = room3DModels[room.id];
                        const hasModel = roomModel?.stage === "success" && !!roomModel.modelUrl;
                        const isSel = selectedRoomId === room.id;
                        return (
                            <button key={room.id} onClick={() => setSelectedRoomId(room.id)}
                                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border text-[11px] font-medium transition-all ${isSel ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
                                    : "bg-white border-[#EBE6DD] text-stone-500 hover:border-[#C5A880] hover:text-[#3D3A36]"
                                    }`}>
                                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${hasImg ? "bg-emerald-400" : "bg-stone-300"}`} />
                                <span>{i + 1}. {room.name}</span>
                                {hasModel && <Box className={`w-3 h-3 ${isSel ? "text-white" : "text-[#C5A880]"}`} />}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Floor plan with clickable waypoints */}
                <div className="lg:col-span-4 bg-white border border-[#EBE6DD] rounded-3xl p-5 shadow-sm">
                    <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-wider font-bold block mb-3">Floor Plan — Click to View Room</span>
                    {overviewPlanImage ? (
                        <div className="relative rounded-xl overflow-hidden border border-[#EBE6DD] bg-[#FAF8F5]">
                            <img src={overviewPlanImage} alt="Floor plan" className="w-full h-auto block select-none" draggable={false} />
                            {allRooms.map((room, i) => {
                                const pos = room.position ?? { x: (20 + i * 15) % 80, y: (20 + i * 20) % 80 };
                                const isSel = selectedRoomId === room.id;
                                const hasImg = !!(generatedImages[room.id]?.day || generatedImages[room.id]?.night);
                                return (
                                    <button key={room.id}
                                        onClick={() => { setSelectedRoomId(room.id); setActiveWaypointRoom(room.id); }}
                                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                                        className={`absolute transform -translate-x-1/2 -translate-y-1/2 focus:outline-none z-10 transition-all group ${isSel ? "scale-125" : "scale-100 hover:scale-110"}`}
                                        title={room.name}>
                                        <span className={`absolute inset-0 -m-3 rounded-full blur-sm animate-pulse ${hasImg ? "bg-emerald-400/30" : "bg-[#C5A880]/25"}`} />
                                        <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-mono font-bold shadow-md transition-all ${isSel ? "bg-[#C5A880] text-white border-white"
                                            : hasImg ? "bg-emerald-500 text-white border-white"
                                                : "bg-white text-[#7B746C] border-[#EBE6DD]"
                                            }`}>{i + 1}</span>
                                        <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-white border border-[#EBE6DD] text-[8px] font-mono px-2 py-0.5 rounded whitespace-nowrap shadow-sm transition-all ${isSel ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                                            {room.name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="aspect-square bg-[#FAF8F5] border border-[#EBE6DD] rounded-xl flex flex-col items-center justify-center gap-2 p-4">
                            {allRooms.map((room, i) => {
                                const isSel = selectedRoomId === room.id;
                                return (
                                    <button key={room.id}
                                        onClick={() => { setSelectedRoomId(room.id); setActiveWaypointRoom(room.id); }}
                                        className={`w-full px-4 py-1.5 rounded-lg text-[10px] font-mono transition-all ${isSel ? "bg-[#C5A880] text-white" : "text-stone-500 hover:bg-[#FAF6EE]"}`}>
                                        {i + 1}. {room.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Active room config summary */}
                    {activeRoom && (
                        <div className="mt-4 p-4 bg-[#FAF8F5] border border-[#EBE6DD] rounded-xl space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="font-serif text-xs font-bold uppercase tracking-wide text-[#3D3A36]">{activeRoom.name}</span>
                                <button onClick={() => setEditingRoom({ id: activeRoom.id, name: activeRoom.name })}
                                    className="text-[9px] font-mono uppercase tracking-wider text-[#C5A880] flex items-center gap-1 hover:underline">
                                    Edit
                                </button>
                            </div>
                            <div className="text-[9px] font-mono text-stone-400 space-y-0.5">
                                <div>Wall: {activeConfig.wallFinish}</div>
                                <div>Floor: {activeConfig.flooringStyle}</div>
                                <div>Light: {activeConfig.lightingMood}</div>
                                {activeConfig.extras.length > 0 && <div>+ {activeConfig.extras.join(", ")}</div>}
                            </div>
                        </div>
                    )}

                    {/* Per-room 3D generation status / trigger */}
                    <div className="mt-3 p-4 bg-[#FAF6EE] border border-[#E9DCC9] rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold flex items-center gap-1">
                                <Box className="w-3 h-3" /> 3D Model
                            </span>
                            {has3DModel && (
                                <span className="text-[9px] font-mono text-emerald-600 flex items-center gap-1 font-bold">
                                    <CheckCircle2 className="w-3 h-3" /> Ready
                                </span>
                            )}
                        </div>

                        {is3DBusy ? (
                            <div className="flex items-center gap-2 text-[10px] font-mono text-stone-500">
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A880]" />
                                <span>{active3D?.message}</span>
                            </div>
                        ) : (
                            <button
                                onClick={() => onGenerate3D(selectedRoomId)}
                                disabled={!hasRoomImage}
                                className="w-full py-2 bg-[#C5A880] hover:bg-[#3D3A36] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-[10px] font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors"
                            >
                                <Box className="w-3 h-3" />
                                {has3DModel ? "Re-generate 3D Model" : "Generate 3D Model"}
                            </button>
                        )}
                        {!hasRoomImage && (
                            <p className="text-[9px] font-mono text-stone-400">Wait for this room's render to finish before generating its 3D model.</p>
                        )}
                        {active3D?.stage === "failed" && (
                            <p className="text-[9px] font-mono text-red-500">{active3D.error}</p>
                        )}
                    </div>
                </div>

                {/* Main room image + controls */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white border border-[#EBE6DD] rounded-3xl p-5 shadow-sm">
                        <div className="relative aspect-video rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
                            {/* Loading state */}
                            {generatedImages[selectedRoomId] === undefined ||
                                (generatedImages[selectedRoomId]?.day === null && generatedImages[selectedRoomId]?.night === null) ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF8F5]">
                                    <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-3" />
                                    <span className="text-xs font-mono text-stone-400">Generating AI render…</span>
                                </div>
                            ) : (
                                <img src={currentRoomImg} alt="Room render"
                                    className="w-full h-full object-cover transition-all duration-700" />
                            )}

                            {/* Overlay badges */}
                            <div className="absolute top-4 left-4">
                                <span className="bg-white/90 backdrop-blur-md border border-stone-200 py-1 px-3 rounded-full shadow text-[9px] font-mono text-[#C5A880] uppercase tracking-wider font-bold">
                                    {GEMINI_API_KEY ? "AI Generated" : "Curated Reference"} · {isDayMode ? "☀ Daytime" : "🌙 Nighttime"}
                                </span>
                            </div>
                            <div className="absolute top-4 right-4">
                                <span className="bg-white/90 backdrop-blur-md border border-stone-200 py-1 px-3 rounded-full shadow text-[9px] font-mono text-[#3D3A36] uppercase tracking-wider">
                                    {aestheticStyle.toUpperCase()} · {furnished ? "Furnished" : "Shell"}
                                </span>
                            </div>

                            {/* Bottom spec bar */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="text-white font-serif text-sm font-bold uppercase tracking-wide block">
                                            {activeRoom?.name ?? selectedRoomId}
                                        </span>
                                        <span className="text-white/70 text-[10px] font-mono">
                                            {activeConfig.wallFinish} · {activeConfig.flooringStyle}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => onRegenerateRoom(selectedRoomId, activeRoom?.name ?? selectedRoomId)}
                                        className="px-3 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-mono uppercase tracking-wider rounded-lg hover:bg-white/30 transition-all flex items-center gap-1">
                                        <RefreshCw className="w-3 h-3" /> Regenerate
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Day/Night thumb switcher */}
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#FAF8F5]">
                            <div className="flex gap-3">
                                {(["day", "night"] as const).map(tod => {
                                    const img = generatedImages[selectedRoomId]?.[tod];
                                    const isActive = (tod === "day") === isDayMode;
                                    return (
                                        <button key={tod} onClick={() => setIsDayMode(tod === "day")}
                                            className={`relative rounded-xl overflow-hidden border-2 transition-all w-20 h-12 ${isActive ? "border-[#C5A880] shadow-md" : "border-[#EBE6DD] opacity-60 hover:opacity-100"}`}>
                                            {img ? (
                                                <img src={img} alt={tod} className="w-full h-full object-cover"
                                                    style={{ filter: tod === "night" ? "brightness(0.7)" : "none" }} />
                                            ) : (
                                                <div className={`w-full h-full flex items-center justify-center ${tod === "night" ? "bg-stone-800" : "bg-stone-100"}`}>
                                                    {tod === "day" ? <Sun className="w-4 h-4 text-stone-400" /> : <Moon className="w-4 h-4 text-stone-500" />}
                                                </div>
                                            )}
                                            <span className={`absolute bottom-0 left-0 right-0 text-[8px] font-mono uppercase text-center py-0.5 ${tod === "night" ? "bg-black/60 text-white" : "bg-white/80 text-stone-600"}`}>{tod}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <button onClick={onContinue}
                                className="px-6 py-2.5 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow flex items-center gap-1.5">
                                <span>3D Walkthrough</span><ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* All rooms grid */}
                    <div className="bg-white border border-[#EBE6DD] rounded-2xl p-5 shadow-sm">
                        <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-wider font-bold block mb-3">All Rooms — {isDayMode ? "Day" : "Night"} View</span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {allRooms.map(room => {
                                const img = generatedImages[room.id]?.[isDayMode ? "day" : "night"];
                                const isSel = selectedRoomId === room.id;
                                const roomModel = room3DModels[room.id];
                                const hasModel = roomModel?.stage === "success" && !!roomModel.modelUrl;
                                return (
                                    <button key={room.id}
                                        onClick={() => { setSelectedRoomId(room.id); setActiveWaypointRoom(room.id); }}
                                        className={`relative rounded-xl overflow-hidden border-2 transition-all aspect-video ${isSel ? "border-[#C5A880] shadow-md scale-[1.02]" : "border-[#EBE6DD] hover:border-[#D9CBB6]"}`}>
                                        {img ? (
                                            <img src={img} alt={room.name} className="w-full h-full object-cover"
                                                style={{ filter: isDayMode ? "none" : "brightness(0.65) contrast(1.1)" }} />
                                        ) : (
                                            <div className="w-full h-full bg-[#FAF8F5] flex items-center justify-center">
                                                <Loader2 className="w-4 h-4 text-[#C5A880] animate-spin" />
                                            </div>
                                        )}
                                        <div className={`absolute bottom-0 left-0 right-0 py-1 px-2 text-[9px] font-mono uppercase tracking-wider truncate flex items-center justify-between ${isDayMode ? "bg-white/85 text-stone-600" : "bg-black/60 text-white"}`}>
                                            <span className="truncate">{room.name}</span>
                                            {hasModel && <Box className="w-3 h-3 text-[#C5A880] flex-shrink-0 ml-1" />}
                                        </div>
                                        {isSel && <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#C5A880] rounded-full shadow" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}