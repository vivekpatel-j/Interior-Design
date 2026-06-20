import { AlertTriangle } from "lucide-react";
import { GEMINI_API_KEY } from "../lib/geminiApi";

export default function ApiKeyBanner() {
    if (GEMINI_API_KEY) return null;
    return (
        <div className="bg-amber-50 border border-amber-200 px-4 py-2.5 flex items-center gap-3 text-xs font-mono">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <span className="text-amber-700">
                <strong>VITE_GEMINI_API_KEY</strong> not detected. Add it to <strong>.env.local</strong> and restart the dev server.
                AI features will use fallback images.
            </span>
        </div>
    );
}