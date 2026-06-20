import { motion } from "motion/react";
import { MapPin, AlertTriangle, ArrowRight } from "lucide-react";
import { ROOM_PRESETS } from "../../../data/dashboardData";
import type { FloorPlanAnalysis, RoomListItem } from "../../../types/dashboard.types";

interface HouseOverviewStepProps {
    overviewPlanImage: string | null;
    analysis: FloorPlanAnalysis | null;
    selectedAnalysisRoomId: string | null;
    selectedRoomId: string;
    setSelectedAnalysisRoomId: (id: string) => void;
    setSelectedRoomId: (id: string) => void;
    onContinue: () => void;
}

export default function HouseOverviewStep({
    overviewPlanImage, analysis, selectedAnalysisRoomId, selectedRoomId,
    setSelectedAnalysisRoomId, setSelectedRoomId, onContinue,
}: HouseOverviewStepProps) {
    const activeAnalyzedRoom = analysis?.rooms.find(r => r.id === selectedAnalysisRoomId) ?? analysis?.rooms[0];

    return (
        <motion.div key="step-overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE6DD] pb-4">
                <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold">Step 03 • Space Blueprints</span>
                    <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36] mt-0.5">Unified House Overview Map</h2>
                    <p className="text-xs text-[#9A938A]">Click room waypoints on your floor plan to study designer suggestions.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Floor plan with waypoints */}
                <div className="lg:col-span-7 bg-white border border-[#EBE6DD] p-8 rounded-3xl flex flex-col min-h-[380px] relative justify-center overflow-hidden shadow-sm">
                    <span className="absolute top-4 left-4 font-mono text-[9px] text-[#C5A880] uppercase tracking-wider bg-[#FAF6EE] px-2.5 py-1 rounded border border-[#E9DCC9]/40 z-10">
                        {analysis ? "AI-Detected Room Waypoints" : "Interactive Space Nodes"}
                    </span>
                    {overviewPlanImage ? (
                        <div className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-[#EBE6DD] bg-[#FAF8F5]">
                            <img src={overviewPlanImage} alt="Uploaded floor plan" className="w-full h-auto block select-none" draggable={false} />
                            {analysis && analysis.rooms.map((room, i) => {
                                const isSelected = selectedAnalysisRoomId === room.id;
                                const pos = room.position ?? { x: 50, y: 50 };
                                return (
                                    <button key={room.id}
                                        onClick={() => { setSelectedAnalysisRoomId(room.id); setSelectedRoomId(room.id); }}
                                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                                        className={`absolute transform -translate-x-1/2 -translate-y-1/2 focus:outline-none z-10 transition-all ${isSelected ? "scale-125" : "scale-100 hover:scale-110"}`}
                                        title={room.type}>
                                        <span className={`absolute inset-0 -m-3 rounded-full blur-sm animate-pulse ${room.highlight ? "bg-emerald-400/30" : "bg-[#C5A880]/25"}`} />
                                        <span className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-mono font-bold shadow-md transition-all ${isSelected ? "bg-[#C5A880] text-white border-white"
                                            : room.highlight ? "bg-emerald-500 text-white border-white"
                                                : "bg-white text-[#7B746C] border-[#EBE6DD]"
                                            }`}>{i + 1}</span>
                                    </button>
                                );
                            })}
                            {!analysis && [
                                { id: "bedroom", label: "Master Suite", left: "30%", top: "30%" },
                                { id: "kitchen", label: "Chef's Kitchen", left: "70%", top: "30%" },
                                { id: "bathroom", label: "Tub Suite", left: "70%", top: "70%" },
                                { id: "living", label: "Double Lounge", left: "30%", top: "70%" },
                            ].map((hst, i) => {
                                const isSel = selectedRoomId === hst.id;
                                return (
                                    <button key={hst.id} onClick={() => setSelectedRoomId(hst.id)}
                                        style={{ left: hst.left, top: hst.top }}
                                        className={`absolute transform -translate-x-1/2 -translate-y-1/2 focus:outline-none z-10 transition-all ${isSel ? "scale-125" : "scale-100 hover:scale-110"}`}>
                                        <span className="absolute inset-0 -m-3 rounded-full bg-[#C5A880]/25 blur-sm animate-pulse" />
                                        <span className={`w-9 h-9 rounded-full border flex items-center justify-center text-[11px] font-mono font-bold shadow-md transition-all ${isSel ? "bg-[#C5A880] text-white border-white" : "bg-white text-[#7B746C] border-[#EBE6DD]"}`}>{i + 1}</span>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="relative w-full max-w-sm mx-auto aspect-square bg-[#FAF8F5] border border-[#EBE6DD] rounded-2xl overflow-hidden p-6 flex items-center justify-center">
                            <div className="absolute inset-0 bg-[radial-gradient(#C5A880_1px,transparent_1px)] [background-size:20px_20px] opacity-15" />
                            <span className="text-xs text-stone-400 font-mono">No plan image available</span>
                        </div>
                    )}
                </div>

                {/* Room detail panel */}
                {analysis ? (
                    <div className="lg:col-span-5 bg-white border border-[#EBE6DD] p-6 rounded-3xl flex flex-col justify-between shadow-sm">
                        {activeAnalyzedRoom ? (
                            <div className="space-y-4">
                                <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5" /> AI Waypoint Description
                                </span>
                                <h3 className="font-serif text-lg uppercase tracking-wide text-[#3D3A36] flex items-center gap-2 border-b border-[#FAF8F5] pb-2 flex-wrap">
                                    <span>{activeAnalyzedRoom.type}</span>
                                    {activeAnalyzedRoom.highlight && <span className="text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-600 font-mono font-bold px-2 py-0.5 rounded-full">Special Feature</span>}
                                    <span className={`text-[9px] font-mono font-normal px-2 py-0.5 rounded-full border ${activeAnalyzedRoom.confidence < 0.65 ? "bg-amber-50 border-amber-200 text-amber-600" : "bg-[#FAF6EE] border-[#E9DCC9]/40 text-[#C5A880]"}`}>
                                        {Math.round(activeAnalyzedRoom.confidence * 100)}% confidence
                                    </span>
                                </h3>
                                <div className="space-y-3 text-xs text-stone-600">
                                    <div className="flex justify-between"><span>Count in plan:</span><strong>{activeAnalyzedRoom.count}</strong></div>
                                    {activeAnalyzedRoom.notes && (
                                        <div>
                                            <span className="font-serif text-[11px] font-bold text-[#C5A880] uppercase tracking-wide block mb-1">AI Notes</span>
                                            <p className="leading-relaxed">{activeAnalyzedRoom.notes}</p>
                                        </div>
                                    )}
                                    {activeAnalyzedRoom.confidence < 0.65 && (
                                        <div className="flex items-start gap-1.5 text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                                            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                                            <span>AI wasn't fully confident — review before proceeding.</span>
                                        </div>
                                    )}
                                </div>
                                <div className="border-t border-[#FAF8F5] pt-3 space-y-1.5 max-h-40 overflow-y-auto">
                                    <span className="font-serif text-[10px] font-bold text-[#7B746C] uppercase tracking-wide block mb-1">All Detected Rooms</span>
                                    {analysis.rooms.map((room, i) => (
                                        <button key={room.id}
                                            onClick={() => { setSelectedAnalysisRoomId(room.id); setSelectedRoomId(room.id); }}
                                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] transition-colors ${room.id === selectedAnalysisRoomId ? "bg-[#FAF6EE] text-[#C5A880] font-bold" : "text-stone-500 hover:bg-[#FAF8F5]"}`}>
                                            <span className="truncate">{i + 1}. {room.type}</span>
                                            {room.highlight && <span className="text-emerald-500 text-[9px]">●</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : <p className="text-xs text-stone-400">No rooms detected.</p>}
                        <button onClick={onContinue}
                            className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1">
                            <span>Set Design Preferences</span><ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ) : (() => {
                    const suggestions = ROOM_PRESETS[selectedRoomId] || ROOM_PRESETS.bedroom;
                    return (
                        <div className="lg:col-span-5 bg-white border border-[#EBE6DD] p-6 rounded-3xl flex flex-col justify-between shadow-sm">
                            <div className="space-y-4">
                                <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Scanned hotzone</span>
                                <h3 className="font-serif text-lg uppercase tracking-wide text-[#3D3A36] flex items-center gap-2 border-b border-[#FAF8F5] pb-2">
                                    <span>{suggestions.name}</span>
                                    <span className="text-[9.5px] bg-[#FAF6EE] border border-[#E9DCC9]/40 text-[#C5A880] font-mono font-normal px-2.5 py-0.5 rounded-full">{suggestions.area}</span>
                                </h3>
                                <div className="space-y-4 text-xs">
                                    <div>
                                        <span className="font-serif text-[11px] font-bold text-[#C5A880] uppercase tracking-wide block mb-1.5">Furniture Layout Blueprint</span>
                                        <div className="space-y-1.5">{suggestions.furniture.map((fur: string, i: number) => (
                                            <div key={i} className="flex items-start gap-2 text-stone-600"><span className="text-[#C5A880]">•</span><span>{fur}</span></div>
                                        ))}</div>
                                    </div>
                                    <div className="border-t border-[#FAF8F5] pt-3">
                                        <span className="font-serif text-[11px] font-bold text-[#7B746C] uppercase tracking-wide block mb-1.5">Lighting suggestions</span>
                                        <div className="space-y-1.5">{suggestions.lighting.map((lt: string, i: number) => (
                                            <div key={i} className="flex items-start gap-2 text-stone-600"><span className="text-[#9A938A]">•</span><span>{lt}</span></div>
                                        ))}</div>
                                    </div>
                                </div>
                            </div>
                            <button onClick={onContinue}
                                className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1">
                                <span>Set Design Preferences</span><ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    );
                })()}
            </div>
        </motion.div>
    );
}