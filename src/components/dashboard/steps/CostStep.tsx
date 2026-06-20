import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { CurrencyCode } from "../../../types/dashboard.types";

interface CostStepProps {
    budgetLimit: number;
    setBudgetLimit: (v: number) => void;
    currencyCode: CurrencyCode;
    setCurrencyCode: (c: CurrencyCode) => void;
    formatCostValue: (v: number) => string;
    onContinue: () => void;
}

export default function CostStep({
    budgetLimit, setBudgetLimit, currencyCode, setCurrencyCode, formatCostValue, onContinue,
}: CostStepProps) {
    return (
        <motion.div key="step-cost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE6DD] pb-4">
                <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold">Step 07 • Material Billings</span>
                    <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36] mt-0.5">Custom Budget Estimation Planner</h2>
                </div>
                <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-full text-[10px] font-mono">
                    <button onClick={() => setCurrencyCode("INR")} className={`px-3 py-1 rounded-full transition-all ${currencyCode === "INR" ? "bg-[#C5A880] text-white font-bold" : "text-stone-500"}`}>INR (₹)</button>
                    <button onClick={() => setCurrencyCode("USD")} className={`px-3 py-1 rounded-full transition-all ${currencyCode === "USD" ? "bg-[#C5A880] text-white font-bold" : "text-stone-500"}`}>USD ($)</button>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-[#EBE6DD] p-8 rounded-3xl shadow-sm">
                    <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold block mb-4">Budget Ceiling Control</span>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-xs font-mono text-stone-600">
                            <span>Adjust Budget Ceiling:</span>
                            <span className="text-[#3D3A36] text-sm font-bold">{formatCostValue(budgetLimit)}</span>
                        </div>
                        <input type="range" min="500000" max="5000000" step="50000" value={budgetLimit}
                            onChange={e => setBudgetLimit(Number(e.target.value))}
                            className="w-full h-1.5 bg-[#FAF8F5] rounded-lg appearance-none cursor-pointer accent-[#C5A880]" />
                        <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                            <span>{formatCostValue(500000)}</span>
                            <span>{formatCostValue(5000000)}</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white border border-[#EBE6DD] p-8 rounded-3xl shadow-sm">
                    <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Estimated Cost Statement:</span>
                    <h2 className="font-serif text-3xl font-extrabold text-[#3D3A36] tracking-tight mt-1 border-b border-[#FAF8F5] pb-3">{formatCostValue(budgetLimit)}</h2>
                    <div className="divide-y divide-[#FAF8F5] mt-4 font-mono text-xs text-stone-600">
                        <div className="py-2.5 flex justify-between"><span>Sofa & Bed pieces:</span><strong>{formatCostValue(budgetLimit * 0.45)}</strong></div>
                        <div className="py-2.5 flex justify-between"><span>Flooring & Marble:</span><strong>{formatCostValue(budgetLimit * 0.20)}</strong></div>
                        <div className="py-2.5 flex justify-between"><span>Dimmable Lighting:</span><strong>{formatCostValue(budgetLimit * 0.15)}</strong></div>
                        <div className="py-2.5 flex justify-between"><span>Wall Plasters:</span><strong>{formatCostValue(budgetLimit * 0.10)}</strong></div>
                        <div className="py-2.5 flex justify-between text-[#C5A880] font-bold"><span>Contingency (10%):</span><strong>{formatCostValue(budgetLimit * 0.10)}</strong></div>
                    </div>
                    <button onClick={onContinue}
                        className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1 shadow">
                        <span>Finalize & Export Files</span><ArrowRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}