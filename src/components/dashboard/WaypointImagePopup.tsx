import { motion } from "motion/react";
import { X, Sun, Moon } from "lucide-react";
import { getRoomFallback } from "../../lib/roomFallback";
import type { GeneratedRoomImages, RoomListItem } from "../../types/dashboard.types";

interface WaypointImagePopupProps {
    roomId: string;
    allRooms: RoomListItem[];
    generatedImages: Record<string, GeneratedRoomImages>;
    isDayMode: boolean;
    setIsDayMode: (v: boolean) => void;
    aestheticStyle: string;
    location: string;
    onClose: () => void;
}

export default function WaypointImagePopup({
    roomId, allRooms, generatedImages, isDayMode, setIsDayMode,
    aestheticStyle, location, onClose,
}: WaypointImagePopupProps) {
    const room = allRooms.find(r => r.id === roomId);
    const img =
        generatedImages[roomId]?.[isDayMode ? "day" : "night"] ??
        getRoomFallback(room?.name ?? roomId, isDayMode ? "day" : "night");

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl overflow-hidden border border-[#EBE6DD] shadow-2xl max-w-2xl w-full"
                onClick={e => e.stopPropagation()}>
                <div className="relative aspect-video bg-stone-100">
                    <img src={img} alt="Room render" className="w-full h-full object-cover" />
                    <button onClick={onClose}
                        className="absolute top-4 right-4 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow border border-stone-200 text-stone-500 hover:text-red-400">
                        <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between">
                        <div>
                            <span className="text-white font-serif text-sm font-bold uppercase tracking-wide">
                                {room?.name}
                            </span>
                            <span className="text-white/70 text-[10px] font-mono block">
                                {aestheticStyle.toUpperCase()} · {isDayMode ? "☀ Daytime" : "🌙 Nighttime"} · {location.split(",")[0]}
                            </span>
                        </div>
                        <div className="flex bg-white/20 border border-white/30 p-0.5 rounded-full text-[9px] font-mono gap-0.5">
                            <button onClick={() => setIsDayMode(true)} className={`px-2 py-1 rounded-full ${isDayMode ? "bg-white text-stone-700 font-bold" : "text-white/70"}`}><Sun className="w-3 h-3" /></button>
                            <button onClick={() => setIsDayMode(false)} className={`px-2 py-1 rounded-full ${!isDayMode ? "bg-white text-stone-700 font-bold" : "text-white/70"}`}><Moon className="w-3 h-3" /></button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}