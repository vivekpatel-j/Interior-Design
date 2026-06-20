import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import {
    ROOM_WALL_FINISHES, FLOORING_STYLES, LIGHTING_MOODS, ROOM_EXTRA_OPTIONS,
} from "../constants/dashboard.constants";
import type { RoomConfig } from "../types/dashboard.types";

interface RoomEditModalProps {
    roomName: string;
    config: RoomConfig;
    onSave: (c: RoomConfig) => void;
    onClose: () => void;
}

export default function RoomEditModal({
    roomName, config, onSave, onClose,
}: RoomEditModalProps) {
    const [local, setLocal] = useState<RoomConfig>({ ...config });

    const toggleExtra = (val: string) => {
        setLocal(prev => ({
            ...prev,
            extras: prev.extras.includes(val)
                ? prev.extras.filter(x => x !== val)
                : [...prev.extras, val],
        }));
    };

    const SelectGrid = ({
        label, options, field,
    }: { label: string; options: string[]; field: keyof RoomConfig }) => (
        <div>
            <label className="block font-serif text-[11px] font-bold uppercase tracking-wide text-[#C5A880] mb-2">{label}</label>
            <div className="grid grid-cols-2 gap-2">
                {options.map(opt => (
                    <button key={opt} onClick={() => setLocal({ ...local, [field]: opt })}
                        className={`py-2 px-3 rounded-xl border text-[10px] font-medium text-left transition-all ${local[field] === opt
                            ? "border-[#C5A880] bg-[#FAF6EE] text-[#3D3A36] font-bold"
                            : "border-[#EBE6DD] text-stone-500 hover:border-[#D9CBB6]"
                            }`}>
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl border border-[#EBE6DD] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-[#EBE6DD] px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
                    <div>
                        <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-widest">Customize Room</span>
                        <h3 className="font-serif text-base uppercase tracking-wide text-[#3D3A36] font-bold">{roomName}</h3>
                    </div>
                    <button onClick={onClose}
                        className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#EBE6DD] flex items-center justify-center text-stone-400 hover:text-red-400 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    <SelectGrid label="Wall Finish" options={ROOM_WALL_FINISHES} field="wallFinish" />
                    <SelectGrid label="Flooring Style" options={FLOORING_STYLES} field="flooringStyle" />
                    <SelectGrid label="Lighting Mood" options={LIGHTING_MOODS} field="lightingMood" />

                    {/* Color accent */}
                    <div>
                        <label className="block font-serif text-[11px] font-bold uppercase tracking-wide text-[#C5A880] mb-2">Color Accent</label>
                        <div className="flex items-center gap-3">
                            <input type="color" value={local.colorAccent}
                                onChange={e => setLocal({ ...local, colorAccent: e.target.value })}
                                className="w-10 h-10 rounded-lg border border-[#EBE6DD] cursor-pointer" />
                            <span className="text-xs font-mono text-stone-500">{local.colorAccent}</span>
                        </div>
                    </div>

                    {/* Special features */}
                    <div>
                        <label className="block font-serif text-[11px] font-bold uppercase tracking-wide text-[#C5A880] mb-2">Special Features</label>
                        <div className="flex flex-wrap gap-2">
                            {ROOM_EXTRA_OPTIONS.map(e => (
                                <button key={e} onClick={() => toggleExtra(e)}
                                    className={`px-3 py-1.5 rounded-full border text-[10px] font-medium transition-all ${local.extras.includes(e)
                                        ? "bg-[#C5A880] border-[#C5A880] text-white"
                                        : "border-[#EBE6DD] text-stone-500 hover:border-[#C5A880]"
                                        }`}>
                                    {e}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="sticky bottom-0 bg-white border-t border-[#EBE6DD] px-6 py-4 rounded-b-3xl flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 border border-[#EBE6DD] rounded-xl text-xs font-mono uppercase tracking-wider text-stone-500">
                        Cancel
                    </button>
                    <button onClick={() => { onSave(local); onClose(); }}
                        className="flex-1 py-2.5 bg-[#C5A880] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-mono uppercase tracking-wider font-bold transition-colors">
                        Save & Regenerate
                    </button>
                </div>
            </motion.div>
        </div>
    );
}