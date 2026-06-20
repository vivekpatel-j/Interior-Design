import { motion } from "motion/react";
import { AlertTriangle, Loader2, ArrowRight } from "lucide-react";
import { GEMINI_API_KEY } from "../../../lib/geminiApi";
import type { FloorPlanAnalysis } from "../../../types/dashboard.types";

interface AiAnalysisStepProps {
    customFile: File | null;
    analysisError: string | null;
    scanProgress: number;
    scanLabel: string;
    analysis: FloorPlanAnalysis | null;
    analysisComplete: boolean;
    onBackToUpload: () => void;
    onContinue: () => void;
}

export default function AiAnalysisStep({
    customFile, analysisError, scanProgress, scanLabel,
    analysis, analysisComplete, onBackToUpload, onContinue,
}: AiAnalysisStepProps) {
    const renderAIDivisions = () => {
        if (analysis && analysisComplete) {
            return (
                <div className="space-y-2 max-w-sm mx-auto text-left font-mono text-[11px] bg-white border border-[#EBE6DD] rounded-xl p-5 shadow-sm divide-y divide-[#FAF8F5]">
                    <div className="pb-2 text-[#C5A880] font-bold uppercase tracking-wider">AI Scanned Divisions:</div>
                    <div className="py-2 flex justify-between text-stone-600">
                        <span>Project Type:</span>
                        <span className="text-[#3D3A36] font-bold">{analysis.projectTypeLabel}</span>
                    </div>
                    {analysis.totalArea && (
                        <div className="py-2 flex justify-between text-stone-600">
                            <span>Total Area:</span>
                            <span className="text-[#3D3A36] font-bold">{analysis.totalArea}</span>
                        </div>
                    )}
                    {[...analysis.rooms].sort((a, b) => b.confidence - a.confidence).map(room => (
                        <div key={room.id} className={`py-2 flex justify-between ${room.highlight ? "text-emerald-600" : "text-stone-600"}`}>
                            <span>{room.type}{room.notes ? ` (${room.notes})` : ""}:</span>
                            <span className={`font-bold ${room.confidence < 0.65 ? "text-amber-500"
                                : room.highlight ? "text-emerald-600"
                                    : "text-[#3D3A36]"
                                }`}>
                                {room.count}{room.confidence < 0.65 ? " ?" : room.highlight ? " Found" : ""}
                            </span>
                        </div>
                    ))}
                    {analysis.warnings.length > 0 && (
                        <div className="pt-2 text-amber-600 text-[10px] flex items-start gap-1.5">
                            <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span>{analysis.warnings[0]}</span>
                        </div>
                    )}
                </div>
            );
        }
        return (
            <div className={`space-y-2 max-w-sm mx-auto text-left font-mono text-[11px] bg-white border border-[#EBE6DD] rounded-xl p-5 shadow-sm divide-y divide-[#FAF8F5] transition-opacity ${scanProgress < 92 ? "opacity-40" : "opacity-100"}`}>
                <div className="pb-2 text-[#C5A880] font-bold uppercase tracking-wider">AI Scanned Divisions:</div>
                <div className="py-2 flex justify-between text-stone-600"><span>Bedrooms Isolated:</span><span className="text-[#3D3A36] font-bold">3</span></div>
                <div className="py-2 flex justify-between text-stone-600"><span>Bathrooms Isolated:</span><span className="text-[#3D3A36] font-bold">2</span></div>
                <div className="py-2 flex justify-between text-stone-600"><span>Main Kitchen Hub:</span><span className="text-[#3D3A36] font-bold">1</span></div>
                <div className="py-2 flex justify-between text-stone-600"><span>Double Height Lounge:</span><span className="text-[#3D3A36] font-bold">1</span></div>
                <div className="pt-2 flex justify-between text-emerald-600"><span>Patio / Terrace Garden:</span><span className="font-bold">1 Found</span></div>
            </div>
        );
    };

    return (
        <motion.div key="step-analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 max-w-lg mx-auto text-center py-8">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold px-2.5 py-0.5 bg-[#FAF6EE] border border-[#EBE6DD] rounded-full">Step 02 • Spatial Indexing</span>
            <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">AI Geometry Layout Mapping</h2>
            <p className="text-xs text-[#9A938A] max-w-sm mx-auto">
                {customFile
                    ? "Gemini AI is analysing your floor plan — detecting rooms, zones, walls, and service paths."
                    : "Neural networks are isolating bedrooms, reading nodes, gardens, plumbing limits, and door clear paths."}
            </p>

            {analysisError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-left space-y-3">
                    <div className="flex items-center gap-2 text-red-600 font-mono text-xs font-bold">
                        <AlertTriangle className="w-4 h-4" /><span>ANALYSIS FAILED</span>
                    </div>
                    <p className="text-red-700 text-xs">{analysisError}</p>
                    {!GEMINI_API_KEY && (
                        <p className="text-xs text-stone-500 font-mono bg-stone-50 p-2 rounded">
                            Add <strong>VITE_GEMINI_API_KEY=your_key</strong> to your <strong>.env.local</strong> file and restart the dev server.
                        </p>
                    )}
                    <button onClick={onBackToUpload}
                        className="px-4 py-2 bg-[#C5A880] text-white rounded-lg text-xs font-mono uppercase tracking-wider">
                        ← Back to Upload
                    </button>
                </div>
            )}

            {!analysisError && (
                <>
                    <div className="relative w-32 h-32 mx-auto flex items-center justify-center my-6">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="44" stroke="#FAF8F5" strokeWidth="4" fill="transparent" />
                            <circle cx="50" cy="50" r="44" stroke="#C5A880" strokeWidth="4" fill="transparent"
                                strokeDasharray={276} strokeDashoffset={276 - (276 * scanProgress) / 100}
                                className="transition-all duration-500" />
                        </svg>
                        <div className="absolute flex flex-col items-center font-mono">
                            {scanProgress < 100 && !analysisComplete
                                ? <Loader2 className="w-5 h-5 text-[#C5A880] animate-spin" />
                                : (<><span className="text-2xl font-bold text-[#3D3A36]">{scanProgress}%</span><span className="text-[8px] text-[#A39B92] uppercase tracking-widest">Complete</span></>)
                            }
                        </div>
                    </div>
                    <p className="text-[10px] font-mono text-[#9A938A] tracking-wider">{scanLabel}</p>
                    {renderAIDivisions()}
                    {analysis?.rawDescription && (
                        <p className="text-[11px] text-stone-500 italic max-w-sm mx-auto mt-2 leading-relaxed">"{analysis.rawDescription}"</p>
                    )}
                    {(analysisComplete || (!customFile && scanProgress >= 92)) && (
                        <button onClick={onContinue}
                            className="px-8 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow-md flex items-center justify-center gap-1.5 mx-auto">
                            <span>Continue to Layout</span><ArrowRight className="w-4 h-4" />
                        </button>
                    )}
                </>
            )}
        </motion.div>
    );
}