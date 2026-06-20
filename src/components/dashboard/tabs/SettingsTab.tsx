import { GEMINI_API_KEY } from "../../../lib/geminiApi";

export default function SettingsTab() {
    return (
        <div className="space-y-8 max-w-2xl mx-auto">
            <div className="border-b border-[#EBE6DD] pb-4">
                <h1 className="font-serif text-xl uppercase tracking-wider text-[#3D3A36]">Workspace Settings</h1>
            </div>
            <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl divide-y divide-[#FAF8F5] text-xs">
                <div className="pb-4 flex items-center justify-between">
                    <div><span className="font-semibold block">Measurement Standard</span><span className="text-[10.5px] text-stone-400">Imperial or Metric</span></div>
                    <select className="bg-[#FAF8F5] border border-[#EBE6DD] py-1.5 px-3 rounded-lg font-mono text-[11px]">
                        <option>Square Feet (sq.ft)</option>
                        <option>Square Meters (sq.m)</option>
                    </select>
                </div>
                <div className="py-4 flex items-center justify-between">
                    <div><span className="font-semibold block">Rendering Engine</span><span className="text-[10.5px] text-stone-400">Hardware accelerated specular highlights</span></div>
                    <span className="text-[10px] uppercase font-mono tracking-wider px-2.5 py-1 bg-[#FAF6EE] text-[#C5A880] border border-[#E9DCC9]/40 rounded-md font-bold">Stable WebGL PRO</span>
                </div>
                <div className="pt-4 flex items-center justify-between">
                    <div><span className="font-semibold block">API Status</span>
                        <span className={`text-[10.5px] font-mono ${GEMINI_API_KEY ? "text-emerald-500" : "text-red-400"}`}>
                            {GEMINI_API_KEY ? "✓ Gemini API key detected" : "✗ VITE_GEMINI_API_KEY not set"}
                        </span>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-md font-mono font-bold ${GEMINI_API_KEY ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-red-50 text-red-500 border border-red-200"}`}>
                        {GEMINI_API_KEY ? "CONNECTED" : "MISSING"}
                    </span>
                </div>
            </div>
        </div>
    );
}