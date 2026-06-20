import { motion } from "motion/react";
import {
    Download, AlertTriangle, Loader2, Check, RefreshCw, ArrowRight, ChevronRight,
} from "lucide-react";
import { SAMPLE_BLUEPRINTS } from "../../../data/dashboardData";
import { GEMINI_API_KEY } from "../../../lib/geminiApi";

interface UploadPlanStepProps {
    isDragging: boolean;
    setIsDragging: (v: boolean) => void;
    previewUrl: string | null;
    customFile: File | null;
    validation: any;
    isValidating: boolean;
    uploadProgress: number;
    fileInputRef: React.RefObject<HTMLInputElement>;
    onDrop: (e: React.DragEvent) => void;
    onUploadFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearFile: () => void;
    onSelectPreloadedBlueprint: (blueprint: any) => void;
}

export default function UploadPlanStep({
    isDragging, setIsDragging,
    previewUrl, customFile, validation, isValidating, uploadProgress,
    fileInputRef, onDrop, onUploadFileChange, onClearFile, onSelectPreloadedBlueprint,
}: UploadPlanStepProps) {
    return (
        <motion.div key="step-upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold px-2 py-0.5 bg-[#FAF6EE] border border-[#E9DCC9]/50 rounded-full">Step 01 • Floor Calibration</span>
                <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Upload Raw Floor Plan Drawing</h2>
                <p className="text-xs text-[#9A938A]">Upload a high-resolution image for Gemini AI to analyse. Or select a demo template below.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                {/* Drop zone */}
                <div className="md:col-span-8">
                    <div
                        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onDrop}
                        onClick={() => !customFile && fileInputRef.current?.click()}
                        className={`bg-white border-2 border-dashed transition-all p-10 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer min-h-[280px] ${isDragging ? "border-[#C5A880] bg-[#FAF6EE]"
                            : validation && !validation.valid ? "border-red-300 bg-red-50"
                                : validation?.valid ? "border-emerald-300"
                                    : "border-[#C5A880]/30 hover:border-[#C5A880]"
                            }`}>
                        <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={onUploadFileChange} />
                        {previewUrl && (
                            <div className="mb-4 relative">
                                <img src={previewUrl} alt="Plan preview" className="h-32 max-w-full rounded-xl object-contain border border-stone-200 shadow-sm" />
                                <button onClick={e => { e.stopPropagation(); onClearFile(); }}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-stone-200 rounded-full flex items-center justify-center text-stone-400 hover:text-red-500 text-xs shadow">✕</button>
                            </div>
                        )}
                        {!previewUrl && (
                            <div className="w-12 h-12 bg-[#FAF6EE] border border-[#E9DCC9] rounded-full flex items-center justify-center text-[#C5A880] mb-4">
                                <Download className="w-5 h-5 rotate-180" />
                            </div>
                        )}
                        <span className="font-serif text-[#3D3A36] text-sm uppercase tracking-wide font-bold block">
                            {previewUrl ? customFile?.name : "Drag & Drop Floor Plan"}
                        </span>
                        <p className="text-[10px] text-stone-500 font-mono mt-1">JPG, PNG, WebP · Min 800×600px · Max 20 MB</p>

                        {isValidating && (
                            <div className="mt-3 flex items-center gap-2 text-[#C5A880] text-xs font-mono">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Checking image quality…</span>
                            </div>
                        )}
                        {validation && !isValidating && (
                            <div className="mt-3 w-full max-w-xs text-left space-y-1">
                                {validation.errors?.map((err: string, i: number) => (
                                    <div key={i} className="flex items-start gap-1.5 text-red-600 text-[10px]">
                                        <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" /><span>{err}</span>
                                    </div>
                                ))}
                                {validation.warnings?.map((w: string, i: number) => (
                                    <div key={i} className="flex items-start gap-1.5 text-amber-600 text-[10px]">
                                        <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" /><span>{w}</span>
                                    </div>
                                ))}
                                {validation.valid && (
                                    <div className="flex items-center gap-1.5 text-emerald-600 text-[10px]">
                                        <Check className="w-3 h-3" />
                                        <span>{validation.width}×{validation.height}px · {validation.sizeKB} KB · Ready for AI analysis</span>
                                    </div>
                                )}
                            </div>
                        )}
                        {uploadProgress > 0 && uploadProgress < 100 && (
                            <div className="w-48 mt-4">
                                <div className="flex justify-between text-[9px] font-mono text-[#C5A880] mb-1"><span>Uploading…</span><span>{uploadProgress}%</span></div>
                                <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#C5A880] rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                </div>
                            </div>
                        )}
                        {!previewUrl && uploadProgress === 0 && (
                            <span className="mt-4 px-5 py-2 bg-[#FAF8F5] border border-[#EBE6DD] hover:border-[#C5A880] text-stone-700 transition-all rounded-xl text-xs uppercase tracking-wide font-medium">
                                Browse Local Files
                            </span>
                        )}
                        {validation && !validation.valid && (
                            <button onClick={e => { e.stopPropagation(); onClearFile(); fileInputRef.current?.click(); }}
                                className="mt-3 flex items-center gap-1.5 text-[#C5A880] text-xs font-mono hover:underline">
                                <RefreshCw className="w-3 h-3" /><span>Try a different file</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Requirements panel */}
                <div className="md:col-span-4 bg-white border border-[#EBE6DD] p-6 rounded-2xl flex flex-col justify-between shadow-sm">
                    <div className="space-y-4">
                        <span className="text-[9.5px] font-mono text-[#C5A880] uppercase tracking-widest block font-bold border-b border-[#FAF8F5] pb-2">Requirements for best AI results</span>
                        <div className="space-y-3 text-xs leading-normal text-stone-600">
                            <p>• <strong>Resolution</strong>: 800×600px minimum</p>
                            <p>• <strong>Max Size</strong>: 20 MB</p>
                            <p>• <strong>Format</strong>: JPG, PNG, or WebP</p>
                            <p>• <strong>Content</strong>: Architectural drawing with room labels if possible</p>
                            <p>• <strong>Works for</strong>: Houses, apartments, hotels, restaurants, offices</p>
                        </div>
                        {!GEMINI_API_KEY && (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[10px] font-mono text-amber-700 space-y-1">
                                <div className="font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> API Key Missing</div>
                                <div>Add <code className="bg-amber-100 px-1 rounded">VITE_GEMINI_API_KEY</code> to <code className="bg-amber-100 px-1 rounded">.env.local</code> and restart dev server.</div>
                            </div>
                        )}
                    </div>
                    <button onClick={() => onSelectPreloadedBlueprint(SAMPLE_BLUEPRINTS[0])}
                        className="w-full py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1.5 mt-6">
                        <span>Try Demo Blueprint</span><ArrowRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Preloaded blueprints */}
            <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl space-y-4">
                <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-wider font-bold">Or select from preloaded architectural templates:</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {SAMPLE_BLUEPRINTS.map((bp: any, i: number) => (
                        <div key={i} onClick={() => onSelectPreloadedBlueprint(bp)}
                            className="p-4 bg-[#FAF8F5] border border-[#EBE6DD]/60 hover:border-[#C5A880] hover:bg-white rounded-xl cursor-pointer transition-all flex flex-col h-28">
                            <span className="font-serif text-xs font-bold text-[#3D3A36] uppercase truncate block">{bp.name}</span>
                            <span className="text-[9px] text-[#C5A880] font-mono block mt-1 uppercase tracking-wider">{bp.type} • {bp.size}</span>
                            <span className="text-[9px] text-zinc-400 uppercase font-mono tracking-wider flex items-center gap-1 mt-auto">
                                Quick load <ChevronRight className="w-3 h-3 text-[#C5A880]" />
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}