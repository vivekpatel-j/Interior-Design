import { motion } from "motion/react";
import {
    Check, FileText, Eye, Layers, Share2, Lock, Download,
} from "lucide-react";

interface ExportStepProps {
    exportPDF: boolean;
    setExportPDF: (v: boolean) => void;
    exportHD: boolean;
    setExportHD: (v: boolean) => void;
    exportCAD: boolean;
    setExportCAD: (v: boolean) => void;
    exportSuccess: boolean;
    setExportSuccess: (v: boolean) => void;
    onReviseSteps: () => void;
    onReturnToDashboard: () => void;
}

export default function ExportStep({
    exportPDF, setExportPDF, exportHD, setExportHD, exportCAD, setExportCAD,
    exportSuccess, setExportSuccess, onReviseSteps, onReturnToDashboard,
}: ExportStepProps) {
    return (
        <motion.div key="step-export" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 max-w-2xl mx-auto">
            <div className="text-center space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold px-2 py-0.5 bg-[#FAF6EE] border border-[#E9DCC9]/50 rounded-full">Step 08 • Download Bundle</span>
                <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Executive Architectural Output Package</h2>
            </div>
            {exportSuccess ? (
                <div className="bg-white border border-emerald-400 p-8 rounded-2xl text-center space-y-4 shadow-sm">
                    <div className="w-12 h-12 bg-emerald-50 rounded-full border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto"><Check className="w-6 h-6" /></div>
                    <h3 className="font-serif text-lg font-bold uppercase tracking-wider text-[#3D3A36]">Download Started!</h3>
                    <p className="text-xs text-stone-500 max-w-sm mx-auto">HD renders, PDF cost report, and CAD DXF vectors packaged and downloading.</p>
                    <div className="pt-2 flex justify-center gap-2">
                        <button onClick={onReviseSteps} className="px-5 py-2 border border-stone-200 rounded-lg text-[10px] font-mono uppercase tracking-widest text-[#C5A880]">Revise Steps</button>
                        <button onClick={onReturnToDashboard} className="px-5 py-2 bg-[#C5A880] hover:bg-[#3D3A36] rounded-lg text-[10px] font-mono uppercase tracking-widest text-white font-bold">Return to Dashboard</button>
                    </div>
                </div>
            ) : (
                <div className="bg-white border border-[#EBE6DD] p-8 rounded-3xl space-y-6 shadow-sm">
                    <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-wider font-bold block border-b border-[#FAF5EE] pb-2">Included Elements Checklist:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            { state: exportPDF, setter: setExportPDF, icon: FileText, label: "PDF Estimate Report", sub: "Cost invoice layout list" },
                            { state: exportHD, setter: setExportHD, icon: Eye, label: "UHD Jpeg Renders Bundle", sub: "AI-generated room images" },
                            { state: exportCAD, setter: setExportCAD, icon: Layers, label: "CAD Vector Contours (DXF)", sub: "AutoCAD or Planner 5D" },
                        ].map(({ state, setter, icon: Icon, label, sub }) => (
                            <div key={label} onClick={() => setter(!state)}
                                className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${state ? "bg-[#FAF6EE] border-[#C5A880] shadow-sm" : "bg-white border-[#EBE6DD]/60 text-stone-400"}`}>
                                <div className="flex items-center gap-3">
                                    <Icon className={`w-5 h-5 ${state ? "text-[#C5A880]" : "text-zinc-300"}`} />
                                    <div className="text-left">
                                        <span className="text-xs uppercase font-serif font-bold text-stone-700 block">{label}</span>
                                        <span className="text-[9px] font-mono">{sub}</span>
                                    </div>
                                </div>
                                <input type="checkbox" checked={state} onChange={() => { }} className="h-4 w-4 accent-[#C5A880]" />
                            </div>
                        ))}
                        <div className="p-4 rounded-xl border border-stone-100 bg-[#FAF8F5] flex items-center justify-between opacity-60">
                            <div className="flex items-center gap-3">
                                <Share2 className="w-5 h-5 text-[#C5A880]" />
                                <div><span className="text-xs uppercase font-serif font-bold text-stone-700 block">Private Shareable Link</span><span className="text-[9px] font-mono">Included in Premium plan</span></div>
                            </div>
                            <Lock className="w-3.5 h-3.5 text-stone-400" />
                        </div>
                    </div>
                    <button onClick={() => setExportSuccess(true)}
                        className="w-full mt-6 py-3.5 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow flex items-center justify-center gap-1.5">
                        <Download className="w-4 h-4" /><span>Package & Download ZIP Folder</span>
                    </button>
                </div>
            )}
        </motion.div>
    );
}