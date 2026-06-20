import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home, Folder, Plus, Armchair, Coins, Download, Settings,
  Search, Bell, Sparkles, BedDouble, Utensils, Bath, Trees, Play, Pause,
  ArrowRight, ArrowLeft, CheckCircle2, ChevronRight,
  Layers, FileText, Check, Lock, LogOut,
  Share2, Camera, Eye, Sun, Moon, AlertTriangle, Loader2, RefreshCw, MapPin,
  Edit3, X, ChevronDown, Sofa, Zap, Droplets, Wind,
} from "lucide-react";
import {
  STYLE_PRESETS, ROOM_PRESETS, SAMPLE_BLUEPRINTS, STYLE_ROOM_MATRIX,
} from "../data/dashboardData";
import { validateFloorPlanImage, fileToBase64 } from "../lib/imageValidation";

// ── ENV KEY FIX: Vite exposes env vars via import.meta.env (no cast needed) ──
const GEMINI_API_KEY: string = import.meta.env.VITE_GEMINI_API_KEY ?? "";
const GEMINI_MODEL: string = import.meta.env.VITE_GEMINI_MODEL ?? "gemini-2.5-flash";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

// ── Debug helper (remove in prod) ────────────────────────────────────────────
if (!GEMINI_API_KEY) {
  console.warn(
    "[InteriorAI] VITE_GEMINI_API_KEY is not set.\n" +
    "1. Add it to your .env.local file as: VITE_GEMINI_API_KEY=your_key_here\n" +
    "2. Restart the dev server (npm run dev)"
  );
} else {
  console.info("[InteriorAI] Gemini API key loaded ✓ model:", GEMINI_MODEL);
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface DashboardProps { onLogout: () => void; }

interface Project {
  id: string; name: string; type: string; image: string;
  progress: number; status: string; style: string; date: string; notes: string;
}

interface RoomConfig {
  wallFinish: string;
  flooringStyle: string;
  lightingMood: string;
  furnitureStyle: string;
  colorAccent: string;
  extras: string[];
}

interface AnalyzedRoom {
  id: string;
  type: string;
  count: number;
  notes: string;
  confidence: number;
  highlight: boolean;
  position?: { x: number; y: number };
}

interface FloorPlanAnalysis {
  projectTypeLabel: string;
  totalArea?: string;
  rooms: AnalyzedRoom[];
  rawDescription: string;
  warnings: string[];
}

// ── Constants ─────────────────────────────────────────────────────────────────
const DEFAULT_ROOM_CONFIG: RoomConfig = {
  wallFinish: "Alabaster Clay",
  flooringStyle: "Warm Oak Engineered Hardwood",
  lightingMood: "Warm Ambient 2700K",
  furnitureStyle: "Custom Bespoke",
  colorAccent: "#C5A880",
  extras: [],
};

const ROOM_WALL_FINISHES = [
  "Alabaster Clay", "Organic Sage", "Sanddrift Ochre", "Terracotta Stone",
  "Midnight Slate", "Pearl White Limewash", "Dusty Blush Rose", "Deep Forest Green",
];

const FLOORING_STYLES = [
  "Warm Oak Engineered Hardwood", "Italian Calacatta Marble",
  "Herringbone Walnut Parquet", "Large Format Concrete Tiles",
  "Hand-Scraped Teak Boards", "Terrazzo with Brass Inlays",
];

const LIGHTING_MOODS = [
  "Warm Ambient 2700K", "Cool Task 4000K", "Dramatic Accent Spotlights",
  "Diffused Cove Lighting", "Statement Pendant Array", "Backlit Panel Glow",
];

const AESTHETIC_STYLES = [
  { id: "modern",       label: "Modern",       desc: "Clean geometry, open flow" },
  { id: "luxury",       label: "Luxury",       desc: "Opulent materials, grandeur" },
  { id: "minimalist",   label: "Minimalist",   desc: "Less is more, silence" },
  { id: "scandinavian", label: "Scandinavian", desc: "Hygge warmth, birch & linen" },
  { id: "industrial",   label: "Industrial",   desc: "Raw concrete, exposed steel" },
  { id: "biophilic",    label: "Biophilic",    desc: "Nature woven into structure" },
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: "proj-1", name: "Pacific Crest Penthouse", type: "Modern Minimalist Duplex",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800",
    progress: 75, status: "3D Walkthrough Active", style: "Minimalist", date: "A few hours ago",
    notes: "Focused on low-lying ash custom joinery and seamless warm microcement floor slabs.",
  },
  {
    id: "proj-2", name: "Bel-Air Heritage Hideaway", type: "Grand Luxury Mansion Suite",
    image: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800",
    progress: 100, status: "Export Package Ready", style: "Luxury", date: "Yesterday",
    notes: "Calacatta stone waterfalls and brass finishes aligned to standard grid calibration.",
  },
  {
    id: "proj-3", name: "Kyoto Forest Chalet", type: "Scandinavian Cozy Cabin",
    image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800",
    progress: 30, status: "Layout Vector Scanning", style: "Scandinavian", date: "3 days ago",
    notes: "White-oiled ash flooring and textured bouclé reading nooks in garden elevation.",
  },
];

const SHOWROOM_PALETTES = [
  { name: "Alabaster Clay",    primary: "#F5F2EB", secondary: "#D9CBB6", text: "Organic & Warm Sand tones for quiet foyers" },
  { name: "Organic Sage",      primary: "#E9ECE1", secondary: "#BAC7A7", text: "Restorative soft green with clay undertones" },
  { name: "Cosmic Walnut",     primary: "#ECE4DA", secondary: "#8E7A63", text: "Deep earthy chocolate paired with ivory base" },
  { name: "Classic Terracotta",primary: "#F9ECE4", secondary: "#D78E76", text: "Warm Mediterranean sun baked earthen bricks" },
];

// ── Fallback stock images ─────────────────────────────────────────────────────
const ROOM_FALLBACK: Record<string, Record<string, string>> = {
  bedroom: {
    day:   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&q=80&w=1200",
  },
  kitchen: {
    day:   "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1556909172-54557c7e4fb7?auto=format&fit=crop&q=80&w=1200",
  },
  bathroom: {
    day:   "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=1200",
  },
  living: {
    day:   "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1200",
  },
  garden: {
    day:   "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1444927714506-8492d94b4e3d?auto=format&fit=crop&q=80&w=1200",
  },
  dining: {
    day:   "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1613252036716-5b0a2f3f3353?auto=format&fit=crop&q=80&w=1200",
  },
  office: {
    day:   "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&q=80&w=1200",
    night: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&q=80&w=1200",
  },
};

function getRoomFallback(roomName: string, tod: "day" | "night"): string {
  const key = Object.keys(ROOM_FALLBACK).find(k => roomName.toLowerCase().includes(k)) || "bedroom";
  return ROOM_FALLBACK[key][tod];
}

// ── Self-contained Gemini API calls ───────────────────────────────────────────

/** Analyze a floor plan image — returns structured room data */
async function apiAnalyzeFloorPlan(
  base64: string,
  mimeType: string,
  onProgress: (pct: number, label: string) => void,
): Promise<FloorPlanAnalysis> {
  onProgress(10, "Sending image to Gemini…");

  const prompt = `You are an expert interior designer and architect. Analyze this floor plan image.

Return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "projectTypeLabel": "Residential House | Apartment | Hotel Room | Office | Restaurant | Other",
  "totalArea": "estimated area string or null",
  "rawDescription": "One sentence describing the overall layout",
  "warnings": ["any image quality warnings"],
  "rooms": [
    {
      "id": "room_1",
      "type": "Master Bedroom",
      "count": 1,
      "notes": "brief design note",
      "confidence": 0.9,
      "highlight": false,
      "position": { "x": 30, "y": 40 }
    }
  ]
}

Position x/y are percentages (0-100) of where the room appears on the plan image.
Identify ALL spaces: bedrooms, bathrooms, kitchen, living areas, corridors, balconies, storage.
Set highlight=true for special/unique spaces.`;

  onProgress(25, "Parsing spatial geometry…");

  const res = await fetch(
    `${GEMINI_BASE}/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { inline_data: { mime_type: mimeType, data: base64 } },
            { text: prompt },
          ],
        }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 4096 },
      }),
    }
  );

  onProgress(65, "Classifying room zones…");

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as any)?.error?.message ||
      `Gemini API returned ${res.status}. Check your VITE_GEMINI_API_KEY in .env.local`
    );
  }

  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  if (!text) throw new Error("Gemini returned an empty response.");

  onProgress(85, "Mapping waypoints…");

  const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(clean) as FloorPlanAnalysis;

  onProgress(100, "Analysis complete.");
  return parsed;
}

/** Generate a room interior image using Gemini image generation */
async function apiGenerateRoomImage(
  roomName: string,
  config: RoomConfig,
  aestheticStyle: string,
  furnished: boolean,
  timeOfDay: "day" | "night",
  location: string,
): Promise<string | null> {
  if (!GEMINI_API_KEY) return null;

  const prompt =
    `Photorealistic interior design render of a ${roomName} in ${aestheticStyle} style. ` +
    `Location: ${location}. ` +
    `Wall finish: ${config.wallFinish}. Flooring: ${config.flooringStyle}. ` +
    `Lighting: ${config.lightingMood}. Furniture style: ${config.furnitureStyle}. ` +
    `${furnished ? "Fully furnished with premium pieces." : "Unfurnished — raw architectural shell only."} ` +
    `${timeOfDay === "day"
      ? "Bright natural daylight streaming through large windows, airy atmosphere."
      : "Moody evening ambience, warm interior lamp glow, night atmosphere."
    } ` +
    (config.extras.length > 0 ? `Special features: ${config.extras.join(", ")}. ` : "") +
    `Ultra-high resolution architectural photography, 8K, award-winning interior design magazine quality.`;

  try {
    const res = await fetch(
      `${GEMINI_BASE}/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.warn("[InteriorAI] Image gen error:", (err as any)?.error?.message);
      return null;
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      if (part.inlineData?.mimeType?.startsWith("image/")) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (e) {
    console.warn("[InteriorAI] Image gen failed:", e);
    return null;
  }
}

// ── Room Edit Modal ───────────────────────────────────────────────────────────
function RoomEditModal({
  roomName, config, onSave, onClose,
}: {
  roomName: string;
  config: RoomConfig;
  onSave: (c: RoomConfig) => void;
  onClose: () => void;
}) {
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
            className={`py-2 px-3 rounded-xl border text-[10px] font-medium text-left transition-all ${
              local[field] === opt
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
          <SelectGrid label="Wall Finish"    options={ROOM_WALL_FINISHES} field="wallFinish" />
          <SelectGrid label="Flooring Style" options={FLOORING_STYLES}    field="flooringStyle" />
          <SelectGrid label="Lighting Mood"  options={LIGHTING_MOODS}     field="lightingMood" />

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
              {["Smart lighting", "Underfloor heating", "Feature wall", "Built-in storage",
                "Skylights", "Indoor plants", "Fireplace", "Art display"].map(e => (
                <button key={e} onClick={() => toggleExtra(e)}
                  className={`px-3 py-1.5 rounded-full border text-[10px] font-medium transition-all ${
                    local.extras.includes(e)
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

// ── API Key Warning Banner ────────────────────────────────────────────────────
function ApiKeyBanner() {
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

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard({ onLogout }: DashboardProps) {
  const [currentTab, setCurrentTab] = useState<"dashboard"|"projects"|"library"|"pricing"|"settings">("dashboard");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectsList, setProjectsList] = useState<Project[]>(INITIAL_PROJECTS);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activePalette, setActivePalette] = useState(SHOWROOM_PALETTES[0]);

  const [projectStep, setProjectStep] = useState<
    "upload-plan"|"ai-analysis"|"house-overview"|"preferences"|"room-design"|"walkthrough"|"cost"|"export"
  >("upload-plan");

  const [selectedRoomId, setSelectedRoomId]   = useState<string>("bedroom");
  const [selectedStyleId, setSelectedStyleId] = useState<string>("luxury");

  // Upload state
  const [selectedBlueprint, setSelectedBlueprint] = useState<any>(SAMPLE_BLUEPRINTS[0]);
  const [uploadProgress, setUploadProgress]         = useState(0);
  const [customFile, setCustomFile]                 = useState<File | null>(null);
  const [previewUrl, setPreviewUrl]                 = useState<string | null>(null);
  const [isDragging, setIsDragging]                 = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validation, setValidation]     = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  // AI analysis state
  const [scanProgress, setScanProgress]         = useState(0);
  const [scanLabel, setScanLabel]               = useState("Initialising spatial indexer…");
  const [analysis, setAnalysis]                 = useState<FloorPlanAnalysis | null>(null);
  const [analysisError, setAnalysisError]       = useState<string | null>(null);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const analysisRan = useRef(false);
  const [selectedAnalysisRoomId, setSelectedAnalysisRoomId] = useState<string | null>(null);

  // Preferences
  const [location, setLocation]               = useState("Surat, Gujarat, India");
  const [aestheticStyle, setAestheticStyle]   = useState("luxury");
  const [furnished, setFurnished]             = useState(true);
  const [globalTimeOfDay, setGlobalTimeOfDay] = useState<"day"|"night">("day");
  const [globalWallFinish, setGlobalWallFinish] = useState("Alabaster Clay");
  const [roomConfigs, setRoomConfigs]           = useState<Record<string, RoomConfig>>({});
  const [editingRoom, setEditingRoom]           = useState<{ id: string; name: string } | null>(null);

  // Generated images
  const [generatedImages, setGeneratedImages] = useState<Record<string, { day: string|null; night: string|null }>>({});
  const [generatingImages, setGeneratingImages]       = useState(false);
  const [generationProgress, setGenerationProgress]   = useState(0);
  const [generationLabel, setGenerationLabel]         = useState("");

  // Room design / walkthrough
  const [isDayMode, setIsDayMode]                     = useState(true);
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [walkthroughProgress, setWalkthroughProgress]   = useState(45);
  const [activeWaypointRoom, setActiveWaypointRoom]     = useState<string | null>(null);

  // Cost
  const [budgetLimit, setBudgetLimit]   = useState(1250000);
  const [currencyCode, setCurrencyCode] = useState<"INR"|"USD">("INR");

  // Export
  const [exportPDF, setExportPDF]           = useState(true);
  const [exportHD, setExportHD]             = useState(true);
  const [exportCAD, setExportCAD]           = useState(true);
  const [exportSuccess, setExportSuccess]   = useState(false);

  // ── Derived room list ─────────────────────────────────────────────────────
  const allRooms = React.useMemo(() => {
    if (analysis && analysis.rooms.length > 0) {
      return analysis.rooms.map(r => ({ id: r.id, name: r.type, position: r.position }));
    }
    return [
      { id: "bedroom",  name: "Bedroom",     position: { x: 30, y: 30 } },
      { id: "kitchen",  name: "Kitchen",     position: { x: 70, y: 30 } },
      { id: "bathroom", name: "Bathroom",    position: { x: 70, y: 70 } },
      { id: "living",   name: "Living Room", position: { x: 30, y: 70 } },
      { id: "garden",   name: "Garden",      position: { x: 50, y: 85 } },
    ];
  }, [analysis]);

  // Init room configs when rooms change
  useEffect(() => {
    setRoomConfigs(prev => {
      const next = { ...prev };
      allRooms.forEach(r => {
        if (!next[r.id]) next[r.id] = { ...DEFAULT_ROOM_CONFIG, wallFinish: globalWallFinish };
      });
      return next;
    });
  }, [allRooms.length]);

  const applyGlobalWall = () => {
    setRoomConfigs(prev => {
      const next = { ...prev };
      allRooms.forEach(r => { next[r.id] = { ...(next[r.id] ?? DEFAULT_ROOM_CONFIG), wallFinish: globalWallFinish }; });
      return next;
    });
  };

  // Walkthrough autoplay
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isPlayingWalkthrough) {
      interval = setInterval(() => setWalkthroughProgress(p => p >= 100 ? 0 : p + 3), 120);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isPlayingWalkthrough]);

  // ── AI analysis effect ────────────────────────────────────────────────────
  useEffect(() => {
    if (projectStep !== "ai-analysis" || analysisRan.current || !customFile) return;
    analysisRan.current = true;
    setAnalysisComplete(false);
    setAnalysisError(null);
    setScanProgress(0);
    setScanLabel("Initialising spatial indexer…");

    (async () => {
      try {
        const base64 = await fileToBase64(customFile);
        const mime = customFile.type === "image/png"  ? "image/png"
                   : customFile.type === "image/webp" ? "image/webp"
                   : "image/jpeg";

        const result = await apiAnalyzeFloorPlan(base64, mime, (pct, label) => {
          setScanProgress(pct);
          setScanLabel(label);
        });

        setAnalysis(result);
        setAnalysisComplete(true);
        if (result.rooms.length > 0) {
          setSelectedAnalysisRoomId(result.rooms[0].id);
          setSelectedRoomId(result.rooms[0].id);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error occurred.";
        setAnalysisError(msg);
        setScanProgress(0);
      }
    })();
  }, [projectStep, customFile]);

  // Reset analysis when file changes
  useEffect(() => {
    analysisRan.current = false;
    setAnalysis(null);
    setAnalysisComplete(false);
    setAnalysisError(null);
    setSelectedAnalysisRoomId(null);
  }, [customFile]);

  // ── Generate ALL room images ──────────────────────────────────────────────
  const generateAllRoomImages = useCallback(async () => {
    setGeneratingImages(true);
    setGenerationProgress(0);

    const total = allRooms.length * 2;
    let done = 0;
    const results: Record<string, { day: string|null; night: string|null }> = {};

    for (const room of allRooms) {
      const config = roomConfigs[room.id] ?? DEFAULT_ROOM_CONFIG;
      results[room.id] = { day: null, night: null };

      setGenerationLabel(`Rendering ${room.name} · Daytime…`);
      const dayImg = await apiGenerateRoomImage(room.name, config, aestheticStyle, furnished, "day", location);
      results[room.id].day = dayImg ?? getRoomFallback(room.name, "day");
      done++;
      setGenerationProgress(Math.round((done / total) * 100));
      setGeneratedImages({ ...results });

      setGenerationLabel(`Rendering ${room.name} · Nighttime…`);
      const nightImg = await apiGenerateRoomImage(room.name, config, aestheticStyle, furnished, "night", location);
      results[room.id].night = nightImg ?? getRoomFallback(room.name, "night");
      done++;
      setGenerationProgress(Math.round((done / total) * 100));
      setGeneratedImages({ ...results });
    }

    setGeneratingImages(false);
    setGenerationLabel("All rooms rendered.");
    setProjectStep("room-design");
    if (allRooms.length > 0) setSelectedRoomId(allRooms[0].id);
  }, [allRooms, roomConfigs, aestheticStyle, furnished, location]);

  // ── Regenerate single room ────────────────────────────────────────────────
  const regenerateSingleRoom = useCallback(async (roomId: string, roomName: string) => {
    const config = roomConfigs[roomId] ?? DEFAULT_ROOM_CONFIG;
    setGeneratedImages(prev => ({ ...prev, [roomId]: { day: null, night: null } }));

    const [dayImg, nightImg] = await Promise.all([
      apiGenerateRoomImage(roomName, config, aestheticStyle, furnished, "day",   location),
      apiGenerateRoomImage(roomName, config, aestheticStyle, furnished, "night", location),
    ]);

    setGeneratedImages(prev => ({
      ...prev,
      [roomId]: {
        day:   dayImg   ?? getRoomFallback(roomName, "day"),
        night: nightImg ?? getRoomFallback(roomName, "night"),
      },
    }));
  }, [roomConfigs, aestheticStyle, furnished, location]);

  // ── File upload helpers ───────────────────────────────────────────────────
  const handleRealFile = async (file: File) => {
    setCustomFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setValidation(null);
    setIsValidating(true);
    setUploadProgress(0);

    const result = await validateFloorPlanImage(file);
    setValidation(result);
    setIsValidating(false);

    if (result.valid) {
      setUploadProgress(10);
      const intv = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) { clearInterval(intv); setProjectStep("ai-analysis"); return 100; }
          return prev + 18;
        });
      }, 80);
    }
  };

  const handleUploadFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleRealFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleRealFile(f);
  };

  const handleSelectPreloadedBlueprint = (blueprint: any) => {
    setSelectedBlueprint(blueprint);
    setCustomFile(null); setPreviewUrl(null);
    setScanProgress(0); setAnalysisComplete(false);
    setAnalysis(null); setSelectedAnalysisRoomId(null);

    let mockPct = 0; let labelIdx = 0;
    const mockLabels = ["Parsing geometry…","Detecting walls…","Isolating rooms…","Classifying zones…","Mapping services…","Indexing layout…"];
    const intv = setInterval(() => {
      mockPct = Math.min(mockPct + 8, 92);
      setScanProgress(mockPct);
      setScanLabel(mockLabels[labelIdx % mockLabels.length]);
      labelIdx++;
      if (mockPct >= 92) clearInterval(intv);
    }, 120);
    setProjectStep("ai-analysis");
  };

  const handleOpenProject = (project: Project) => {
    setActiveProject(project);
    setCustomFile(null); setPreviewUrl(null);
    setAnalysis(null); setAnalysisComplete(false); setSelectedAnalysisRoomId(null);
    if      (project.progress === 100) setProjectStep("export");
    else if (project.progress >= 70)   setProjectStep("walkthrough");
    else if (project.progress >= 30)   setProjectStep("room-design");
    else                               setProjectStep("upload-plan");
  };

  const handleCreateNewProject = () => {
    const newProj: Project = {
      id: `proj-${Date.now()}`, name: "My Dream Summer Villa", type: "Modern Luxury Home",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
      progress: 10, status: "Fresh Upload Draft", style: "Luxury", date: "Just created",
      notes: "Custom design curated for comfortable multi-generation family resort layouts.",
    };
    setProjectsList([newProj, ...projectsList]);
    setActiveProject(newProj);
    setCustomFile(null); setValidation(null); setUploadProgress(0); setPreviewUrl(null);
    setProjectStep("upload-plan");
  };

  const formatCostValue = (value: number) => {
    const rate = currencyCode === "USD" ? 0.012 : 1;
    return `${currencyCode === "INR" ? "₹" : "$"}${Math.round(value * rate).toLocaleString()}`;
  };

  const overviewPlanImage = previewUrl || selectedBlueprint?.url || null;
  const activeAnalyzedRoom = analysis?.rooms.find(r => r.id === selectedAnalysisRoomId) ?? analysis?.rooms[0];

  const currentRoomImg =
    generatedImages[selectedRoomId]?.[isDayMode ? "day" : "night"] ??
    getRoomFallback(allRooms.find(r => r.id === selectedRoomId)?.name ?? selectedRoomId, isDayMode ? "day" : "night");

  const STEPS = [
    { id: "upload-plan",    label: "Upload Plan" },
    { id: "ai-analysis",    label: "AI Analysis" },
    { id: "house-overview", label: "House Overview" },
    { id: "preferences",    label: "Preferences" },
    { id: "room-design",    label: "Room Design" },
    { id: "walkthrough",    label: "3D Walkthrough" },
    { id: "cost",           label: "Cost Estimate" },
    { id: "export",         label: "Export" },
  ];

  // ── Scan status UI ────────────────────────────────────────────────────────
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
              <span className={`font-bold ${
                room.confidence < 0.65 ? "text-amber-500"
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

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#3D3A36] font-sans antialiased selection:bg-[#E2D8C9] overflow-x-hidden flex flex-col">

      {/* API Key Banner */}
      <ApiKeyBanner />

      {/* HEADER */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-[#EBE6DD] z-50 px-6 lg:px-12 py-3.5 flex items-center justify-between shadow-[0_2px_12px_rgba(197,168,128,0.03)]">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveProject(null); setCurrentTab("dashboard"); }}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#C5A880] to-[#E9DCC9] p-[1.5px]">
            <div className="w-full h-full bg-white rounded-full flex items-center justify-center font-serif text-[#C5A880] font-black text-sm">α</div>
          </div>
          <div>
            <span className="font-serif text-[15px] font-bold tracking-wider text-[#3D3A36] uppercase">
              Atelier<span className="text-[#C5A880] font-normal font-serif italic">.studio</span>
            </span>
            <p className="text-[8px] tracking-[0.25em] text-[#9A938A] font-mono uppercase leading-none mt-0.5">Luxury Space Curator</p>
          </div>
        </div>

        {!activeProject && (
          <nav className="hidden md:flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-full border border-[#EBE6DD]">
            {[
              { id: "dashboard", label: "Dashboard",      icon: Home },
              { id: "projects",  label: "My Projects",    icon: Folder },
              { id: "library",   label: "Design Library", icon: Sparkles },
              { id: "pricing",   label: "Pricing",        icon: Coins },
              { id: "settings",  label: "Settings",       icon: Settings },
            ].map(tab => {
              const Icon = tab.icon;
              const isSel = currentTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setCurrentTab(tab.id as any)}
                  className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium tracking-wide transition-all ${
                    isSel ? "bg-white text-[#C5A880] shadow-[0_2px_6px_rgba(197,168,128,0.12)] border border-[#EBE6DD]"
                          : "text-[#7B746C] hover:text-[#3D3A36]"
                  }`}>
                  <Icon className="w-3.5 h-3.5" /><span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-3.5">
          <div className="relative">
            <button onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 rounded-full hover:bg-[#FAF8F5] border border-stone-200 text-[#7B746C] transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#C5A880] rounded-full ring-2 ring-white" />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-11 w-80 bg-white border border-[#EBE6DD] p-4 rounded-2xl shadow-xl z-50 space-y-3 text-xs">
                <span className="font-serif text-[11px] uppercase tracking-wider text-[#C5A880] font-bold block border-b border-[#FAF8F5] pb-2">AI Smart Assistant Log</span>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  <p className="text-[#3D3A36]">• <strong>Pacific Crest Villa</strong>: 3D Render shadow alignment recalibrated.</p>
                  <p className="text-[#3D3A36]">• <strong>Bel-Air Mansion</strong>: Perfect vector accuracy target achieved.</p>
                  <p className="text-[#3D3A36]">• Smart tips: Recommended wall shade for bedrooms is <strong>Alabaster Clay</strong>.</p>
                </div>
                <button onClick={() => setNotificationsOpen(false)}
                  className="w-full py-1.5 bg-[#FAF8F5] text-[#C5A880] rounded-lg text-[10px] font-mono tracking-wider font-bold">
                  DISMISS
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 border-l border-stone-200 pl-3.5">
            <div className="w-8 h-8 rounded-full bg-[#E9DCC9] border border-[#D9CBB6] flex items-center justify-center text-xs font-serif text-[#7B746C] font-semibold">DC</div>
            <div className="hidden sm:block text-left">
              <span className="text-[11px] block font-semibold text-[#3D3A36]">Dilip Chavda</span>
              <span className="text-[9px] text-[#A39B92] block font-mono">Premium Creator</span>
            </div>
            <button onClick={onLogout}
              className="p-1.5 text-stone-400 hover:text-red-500 rounded-lg hover:bg-stone-50 transition-colors" title="Logout">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* PROJECT STEP BAR */}
      {activeProject && (
        <div className="bg-white border-b border-[#EBE6DD] py-4 px-6 lg:px-12">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveProject(null)}
                className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#EBE6DD] text-[11px] font-medium text-[#7B746C] hover:text-[#3D3A36] flex items-center gap-1.5 transition-colors group">
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                <span>Dashboard</span>
              </button>
              <div className="border-l border-stone-200 pl-3">
                <h2 className="font-serif text-[15px] font-bold text-[#3D3A36] tracking-wide truncate max-w-xs">{activeProject.name}</h2>
                <p className="text-[10px] text-[#C5A880] font-sans italic tracking-wide">{activeProject.type}</p>
              </div>
            </div>
            <div className="flex items-center overflow-x-auto pb-1 md:pb-0 gap-1.5 scrollbar-thin">
              {STEPS.map((st, idx) => {
                const stepOrder = STEPS.map(s => s.id);
                const currIdx  = stepOrder.indexOf(projectStep);
                const stepIdx  = stepOrder.indexOf(st.id);
                const isPassed  = stepIdx < currIdx;
                const isCurrent = projectStep === st.id;
                return (
                  <React.Fragment key={st.id}>
                    {idx > 0 && <span className="text-[#D3C9BE] text-xs">→</span>}
                    <button onClick={() => { setExportSuccess(false); setProjectStep(st.id as any); }}
                      className={`text-[11px] px-3 py-1 rounded-full whitespace-nowrap transition-all font-medium ${
                        isCurrent ? "bg-[#C5A880] text-white shadow-sm"
                        : isPassed ? "text-[#C5A880] bg-[#FAF6EE] font-bold"
                        : "text-[#9A938A] hover:text-[#3D3A36]"
                      }`}>
                      <span className="font-mono text-[9px] mr-1 opacity-70">0{idx + 1}</span>{st.label}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8 lg:p-12 space-y-10">

        {/* ── DASHBOARD TAB ── */}
        {!activeProject && currentTab === "dashboard" && (
          <div className="space-y-10">
            {/* Hero */}
            <div className="relative overflow-hidden bg-cover bg-center rounded-3xl p-8 sm:p-12 text-stone-100 flex flex-col justify-end min-h-[280px]"
              style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.4),rgba(0,0,0,0.55)),url('https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1600')` }}>
              <div className="absolute top-6 left-6 inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-[#E9DCC9]" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#E9DCC9]">Premium Concierge Workspace</span>
              </div>
              <div className="space-y-3 max-w-xl">
                <h1 className="font-serif text-3xl sm:text-4xl text-white font-normal uppercase leading-tight tracking-wide">
                  Welcome to elegant architectural design,{" "}
                  <span className="italic block font-serif text-[#E9DCC9] lowercase font-normal capitalize">Dilip</span>
                </h1>
                <p className="text-stone-300 text-xs leading-relaxed font-sans font-light">
                  Transform raw blueprint schemas into photorealistic 3D sanctuaries.
                </p>
                <div className="flex items-center gap-2 max-w-md bg-white/95 backdrop-blur-sm border border-stone-200 rounded-xl p-1.5 pl-3 shadow-lg mt-4">
                  <Search className="w-4 h-4 text-[#C5A880]" />
                  <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search master suite plans, scandinavian layouts..."
                    className="w-full bg-transparent outline-none text-xs text-[#3D3A36]" />
                  <button onClick={handleCreateNewProject}
                    className="px-5 py-2 bg-[#C5A880] text-white rounded-lg text-xs font-medium uppercase tracking-wider hover:bg-neutral-800 transition-colors">
                    Draft AI
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3D3A36] uppercase tracking-wider">Your Dream Draft Projects</h3>
                    <p className="text-[#9A938A] text-xs">Open customized space layout boards instantly.</p>
                  </div>
                  <button onClick={handleCreateNewProject}
                    className="px-5 py-2 rounded-full border border-[#C5A880]/30 hover:bg-[#FAF6EE] text-[#C5A880] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors">
                    <Plus className="w-4 h-4" /><span>Create New Project</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* New project card */}
                  <div onClick={handleCreateNewProject}
                    className="border-2 border-dashed border-[#C5A880]/20 hover:border-[#C5A880] hover:bg-white bg-transparent transition-all p-8 rounded-2xl flex flex-col justify-between text-left cursor-pointer min-h-[220px]">
                    <div className="w-10 h-10 bg-[#FAF6EE] border border-[#E9DCC9] rounded-full flex items-center justify-center text-[#C5A880] mb-4">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-serif text-[#C5A880] text-lg font-semibold block">Create Custom Retreat</span>
                      <p className="text-xs text-[#9A938A] font-sans mt-1">Upload blueprint, draft hand-drawn lines, or copy layout formats.</p>
                    </div>
                    <span className="text-[10px] font-bold text-[#3D3A36] uppercase tracking-wider flex items-center gap-1 mt-4">Start Designing Workspace →</span>
                  </div>
                  {/* Project cards */}
                  {projectsList.map(p => (
                    <div key={p.id}
                      className="bg-white rounded-2xl border border-[#EBE6DD] overflow-hidden flex flex-col justify-between min-h-[220px] hover:shadow-[0_12px_45px_rgba(197,168,128,0.12)] transition-all group">
                      <div className="relative h-24 overflow-hidden bg-stone-100">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute bottom-2 left-2 bg-white/95 px-2.5 py-0.5 rounded-full text-[9px] font-mono text-[#C5A880] uppercase tracking-wider border border-stone-100">{p.style} preset</span>
                      </div>
                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="font-serif text-sm font-bold text-[#3D3A36] uppercase truncate">{p.name}</h4>
                            <span className="text-[10px] text-stone-400 font-mono italic">{p.date}</span>
                          </div>
                          <p className="text-[#9A938A] text-[11px] mt-0.5">{p.type}</p>
                          <p className="text-[#7B746C] text-[10.5px] italic mt-1.5 line-clamp-1">"{p.notes}"</p>
                        </div>
                        <div className="pt-3 border-t border-[#FAF8F5] mt-3 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-mono uppercase text-[#9A938A] tracking-wider">Status: {p.status}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[11px] font-semibold text-[#3D3A36]">{p.progress}%</span>
                              <div className="w-14 h-1 bg-stone-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#C5A880] rounded-full" style={{ width: `${p.progress}%` }} />
                              </div>
                            </div>
                          </div>
                          <button onClick={() => handleOpenProject(p)}
                            className="px-4 py-1.5 bg-[#C5A880] text-white text-[11px] font-medium tracking-wide uppercase rounded-lg hover:bg-[#3D3A36] transition-colors">
                            Open Project
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-8">
                {/* Style presets */}
                <div className="bg-white p-6 rounded-2xl border border-[#EBE6DD] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#FAF8F5] pb-3">
                    <h4 className="font-serif text-sm uppercase tracking-wider font-bold text-[#3D3A36]">Luxury Style Presets</h4>
                    <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Showroom</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 pt-1.5">
                    {STYLE_PRESETS.map((preset: any) => (
                      <button key={preset.id} onClick={() => setSelectedStyleId(preset.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedStyleId === preset.id
                            ? "bg-[#FAF6EE] border-[#C5A880] text-[#3D3A36]"
                            : "bg-[#FAF8F5] border-[#EBE6DD]/60 text-stone-500 hover:border-[#D9CBB6]"
                        }`}>
                        <span className="text-xs font-serif font-bold uppercase tracking-wider block text-[#C5A880] truncate">{preset.id}</span>
                        <span className="text-[9px] text-[#9A938A] block leading-snug mt-0.5 line-clamp-2">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI tips */}
                <div className="bg-gradient-to-br from-[#FAF6EE] to-[#F1ECE1] p-6 rounded-2xl border border-[#EBE6DD] space-y-4">
                  <div className="flex items-center gap-2 text-[#C5A880]">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-[10px] font-mono uppercase tracking-widest font-bold">Personal Design Assistant</span>
                  </div>
                  <h4 className="font-serif text-sm text-[#3D3A36] uppercase font-bold tracking-wide">Spatial Optimization Hints</h4>
                  <div className="space-y-3 pt-2 text-xs text-[#7B746C]">
                    <div className="p-2.5 bg-white rounded-lg flex items-start gap-2 border border-stone-200/50">
                      <span className="text-[#C5A880] text-sm">•</span>
                      <p className="leading-snug">North facing living rooms reflect colder shades; balance with <strong>Organic Sage</strong> or custom terracotta wash.</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-lg flex items-start gap-2 border border-stone-200/50">
                      <span className="text-[#C5A880] text-sm">•</span>
                      <p className="leading-snug">Spreading linear reading pendants on master suites raises comfort profile ratios up to 40%.</p>
                    </div>
                  </div>
                  <button onClick={handleCreateNewProject}
                    className="w-full py-2 bg-white hover:bg-[#FAF8F5] border border-[#E9DCC9] rounded-xl text-xs font-mono tracking-wider font-bold text-[#C5A880] uppercase transition-colors shadow-sm">
                    GENERATE CUSTOM STYLE BOARD
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PROJECTS TAB ── */}
        {!activeProject && currentTab === "projects" && (
          <div className="space-y-8">
            <div className="border-b border-[#EBE6DD] pb-5">
              <h1 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Active Architectural Blueprints</h1>
              <p className="text-xs text-[#9A938A] mt-1">Review, monitor, and configure active building envelopes and interior plans.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projectsList.map(p => (
                <div key={p.id} className="bg-white border border-[#EBE6DD] rounded-2xl overflow-hidden shadow-sm flex flex-col h-72 hover:shadow-md transition-all">
                  <div className="relative h-32 bg-stone-100"><img src={p.image} alt={p.name} className="w-full h-full object-cover" /></div>
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#3D3A36] truncate">{p.name}</h4>
                      <p className="text-[10px] text-[#C5A880] font-mono uppercase tracking-wider mt-0.5">{p.type} • {p.style}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#FAF8F5] mt-3">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">Progress: {p.progress}%</span>
                      <button onClick={() => handleOpenProject(p)} className="px-4 py-1.5 bg-[#C5A880] text-white text-[11px] font-medium tracking-wide uppercase rounded-lg">Open Design</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── LIBRARY TAB ── */}
        {!activeProject && currentTab === "library" && (
          <div className="space-y-8">
            <div className="border-b border-[#EBE6DD] pb-5">
              <h1 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">Atelier Showroom & Material Studio</h1>
              <p className="text-xs text-[#9A938A] mt-1">Discover custom-textured palettes, designer furniture chips, and flooring timber boards.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 bg-white border border-[#EBE6DD] p-6 rounded-2xl space-y-4">
                <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Custom Palette Chips</span>
                <div className="space-y-2.5 pt-2">
                  {SHOWROOM_PALETTES.map(shw => (
                    <button key={shw.name} onClick={() => setActivePalette(shw)}
                      className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${
                        activePalette.name === shw.name ? "border-[#C5A880] bg-[#FAF6EE]" : "border-[#EBE6DD]/60 hover:bg-[#FAF8F5]"
                      }`}>
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full border border-stone-200" style={{ backgroundColor: shw.secondary }} />
                        <div className="text-left">
                          <span className="text-xs font-semibold text-[#3D3A36] block">{shw.name}</span>
                          <span className="text-[10px] text-zinc-500">{shw.text}</span>
                        </div>
                      </div>
                      <CheckCircle2 className={`w-4 h-4 ${activePalette.name === shw.name ? "text-[#C5A880]" : "text-stone-300"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7 bg-white border border-[#EBE6DD] p-6 rounded-2xl flex flex-col min-h-[300px]" style={{ backgroundColor: activePalette.primary }}>
                <div className="space-y-3">
                  <span className="text-[9.5px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">Micro-Ambient Mood Room Preview</span>
                  <h3 className="font-serif text-lg text-stone-800 tracking-wide">Atmosphere mapped to <span className="underline italic text-[#C5A880]">{activePalette.name}</span></h3>
                  <p className="text-xs leading-relaxed text-stone-600 max-w-md">Luminosity is soft and cozy; shadows adopt organic undertones for peaceful afternoon reflections.</p>
                </div>
                <div className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-stone-200/50 flex flex-wrap gap-4 items-center justify-between mt-6 text-xs text-stone-700">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: activePalette.secondary }} />
                    <span>Luster Level: <strong>Smooth Matte</strong></span>
                  </div>
                  <span>Light Reflectivity: <strong>72 LRV</strong></span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PRICING TAB ── */}
        {!activeProject && currentTab === "pricing" && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="text-center"><h1 className="font-serif text-3xl uppercase tracking-wider text-[#3D3A36]">Curator Premium pricing plans</h1></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              {[
                { tier: "Atelier Standard",      price: "FREE",         sub: "Perfect for sketching simple floor layout vectors.",                                    cta: "Current Tier",      highlight: false },
                { tier: "Creative Pro Concierge", price: "₹ 14,999/year",sub: "Photorealistic 4K rendering, limitless uploads, smart cost estimator.",               cta: "Upgrade Pro",       highlight: true  },
                { tier: "Enterprise Studio",      price: "Custom",       sub: "Custom APIs for premium boutique firms and architectural scale calibrations.",          cta: "Contact Concierge", highlight: false },
              ].map(plan => (
                <div key={plan.tier}
                  className={`bg-white p-6 rounded-2xl text-center flex flex-col min-h-[300px] relative ${plan.highlight ? "border-2 border-[#C5A880] shadow-md" : "border border-[#EBE6DD] shadow-sm"}`}>
                  {plan.highlight && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#C5A880] text-white font-mono text-[9px] uppercase tracking-widest px-3 py-1 rounded-full font-bold">Most Popular</span>}
                  <div className="space-y-4 flex-grow">
                    <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wide">{plan.tier}</span>
                    <h3 className="font-serif text-xl font-bold">{plan.price}</h3>
                    <p className="text-xs text-zinc-500 leading-normal">{plan.sub}</p>
                  </div>
                  <button className={`w-full mt-6 py-2 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all ${plan.highlight ? "bg-[#C5A880] hover:bg-zinc-800 text-white" : "border border-stone-200 hover:bg-stone-50 text-[#7B746C]"}`}>
                    {plan.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {!activeProject && currentTab === "settings" && (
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
        )}

        {/* ════════════════════════════════════════════════════════════════════
            PROJECT WORKFLOW STEPS
        ════════════════════════════════════════════════════════════════════ */}
        {activeProject && (
          <div className="space-y-8">
            <AnimatePresence mode="wait">

              {/* ── STEP 1: UPLOAD ───────────────────────────────────────────── */}
              {projectStep === "upload-plan" && (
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
                        onDrop={handleDrop}
                        onClick={() => !customFile && fileInputRef.current?.click()}
                        className={`bg-white border-2 border-dashed transition-all p-10 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer min-h-[280px] ${
                          isDragging ? "border-[#C5A880] bg-[#FAF6EE]"
                          : validation && !validation.valid ? "border-red-300 bg-red-50"
                          : validation?.valid ? "border-emerald-300"
                          : "border-[#C5A880]/30 hover:border-[#C5A880]"
                        }`}>
                        <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={handleUploadFileChange} />
                        {previewUrl && (
                          <div className="mb-4 relative">
                            <img src={previewUrl} alt="Plan preview" className="h-32 max-w-full rounded-xl object-contain border border-stone-200 shadow-sm" />
                            <button onClick={e => { e.stopPropagation(); setCustomFile(null); setPreviewUrl(null); setValidation(null); setUploadProgress(0); }}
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
                          <button onClick={e => { e.stopPropagation(); setCustomFile(null); setPreviewUrl(null); setValidation(null); fileInputRef.current?.click(); }}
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
                      <button onClick={() => handleSelectPreloadedBlueprint(SAMPLE_BLUEPRINTS[0])}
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
                        <div key={i} onClick={() => handleSelectPreloadedBlueprint(bp)}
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
              )}

              {/* ── STEP 2: AI ANALYSIS ──────────────────────────────────────── */}
              {projectStep === "ai-analysis" && (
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
                      <button onClick={() => { setAnalysisError(null); setProjectStep("upload-plan"); }}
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
                        <button onClick={() => setProjectStep("house-overview")}
                          className="px-8 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow-md flex items-center justify-center gap-1.5 mx-auto">
                          <span>Continue to Layout</span><ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </motion.div>
              )}

              {/* ── STEP 3: HOUSE OVERVIEW ───────────────────────────────────── */}
              {projectStep === "house-overview" && (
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
                                <span className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-mono font-bold shadow-md transition-all ${
                                  isSelected ? "bg-[#C5A880] text-white border-white"
                                  : room.highlight ? "bg-emerald-500 text-white border-white"
                                  : "bg-white text-[#7B746C] border-[#EBE6DD]"
                                }`}>{i + 1}</span>
                              </button>
                            );
                          })}
                          {!analysis && [
                            { id: "bedroom", label: "Master Suite",    left: "30%", top: "30%" },
                            { id: "kitchen", label: "Chef's Kitchen",  left: "70%", top: "30%" },
                            { id: "bathroom",label: "Tub Suite",       left: "70%", top: "70%" },
                            { id: "living",  label: "Double Lounge",   left: "30%", top: "70%" },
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
                        <button onClick={() => setProjectStep("preferences")}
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
                          <button onClick={() => setProjectStep("preferences")}
                            className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1">
                            <span>Set Design Preferences</span><ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              )}

              {/* ── STEP 4: PREFERENCES ──────────────────────────────────────── */}
              {projectStep === "preferences" && (
                <motion.div key="step-preferences" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">
                  <div className="border-b border-[#EBE6DD] pb-5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold">Step 04 • Design Preferences</span>
                    <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36] mt-1">Configure Your Interior Vision</h2>
                    <p className="text-xs text-[#9A938A] mt-1">Set global preferences that define the AI-generated designs for all rooms. Fine-tune each room individually below.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* ── LEFT: Global settings ── */}
                    <div className="space-y-5">

                      {/* Location — locked */}
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Location</span>
                          </div>
                          <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#C5A880] bg-[#FAF6EE] border border-[#E9DCC9]/50 px-2 py-0.5 rounded-full">
                            <Lock className="w-2.5 h-2.5" /> Default & Locked
                          </span>
                        </div>
                        <div className="flex items-center gap-3 bg-[#FAF8F5] border border-[#EBE6DD] rounded-xl px-4 py-3">
                          <div className="w-8 h-8 rounded-full bg-[#E9DCC9] flex items-center justify-center flex-shrink-0">
                            <MapPin className="w-4 h-4 text-[#C5A880]" />
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-[#3D3A36] block">{location}</span>
                            <span className="text-[10px] text-stone-400 font-mono">Climate & sunlight context applied to renders</span>
                          </div>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">Location informs day/night lighting angles, sunlight quality, and climate-appropriate materials in AI renders.</p>
                      </div>

                      {/* Aesthetic Style — locked after selection, applies globally */}
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Aesthetic Style</span>
                          </div>
                          <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#C5A880] bg-[#FAF6EE] border border-[#E9DCC9]/50 px-2 py-0.5 rounded-full">
                            <Lock className="w-2.5 h-2.5" /> Applies to all rooms
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {AESTHETIC_STYLES.map(s => (
                            <button key={s.id} onClick={() => setAestheticStyle(s.id)}
                              className={`p-3 rounded-xl border text-left transition-all ${
                                aestheticStyle === s.id
                                  ? "border-[#C5A880] bg-[#FAF6EE] shadow-sm"
                                  : "border-[#EBE6DD] hover:border-[#D9CBB6] bg-[#FAF8F5]"
                              }`}>
                              <span className={`text-xs font-serif font-bold uppercase tracking-wide block ${aestheticStyle === s.id ? "text-[#C5A880]" : "text-[#7B746C]"}`}>{s.label}</span>
                              <span className="text-[9px] text-stone-400 mt-0.5 block leading-snug">{s.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Furnishing toggle */}
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <Sofa className="w-4 h-4 text-[#C5A880]" />
                          <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Furnishing</span>
                        </div>
                        <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-xl">
                          <button onClick={() => setFurnished(true)}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${furnished ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                            <Armchair className="w-3.5 h-3.5" /> Fully Furnished
                          </button>
                          <button onClick={() => setFurnished(false)}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${!furnished ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                            <Layers className="w-3.5 h-3.5" /> Unfurnished Shell
                          </button>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">
                          {furnished ? "AI renders will include premium furniture, decor, and styling." : "AI renders show raw architectural space — walls, floors, ceiling only."}
                        </p>
                      </div>

                      {/* Day / Night */}
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <Sun className="w-4 h-4 text-[#C5A880]" />
                          <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Default View Time</span>
                        </div>
                        <div className="flex bg-[#FAF8F5] border border-[#EBE6DD] p-1 rounded-xl">
                          <button onClick={() => { setGlobalTimeOfDay("day"); setIsDayMode(true); }}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${globalTimeOfDay === "day" ? "bg-[#C5A880] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                            <Sun className="w-3.5 h-3.5" /> Daytime
                          </button>
                          <button onClick={() => { setGlobalTimeOfDay("night"); setIsDayMode(false); }}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 ${globalTimeOfDay === "night" ? "bg-[#3D3A36] text-white shadow-sm" : "text-stone-400 hover:text-stone-600"}`}>
                            <Moon className="w-3.5 h-3.5" /> Nighttime
                          </button>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 font-mono">Both day & night renders are generated. This sets the initial display view.</p>
                      </div>

                      {/* Global Wall Finish */}
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-[#C5A880]" />
                            <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Global Wall Finish</span>
                          </div>
                          <button onClick={applyGlobalWall}
                            className="text-[9px] font-mono uppercase tracking-wider text-[#C5A880] border border-[#C5A880]/30 px-2 py-0.5 rounded hover:bg-[#FAF6EE] transition-colors">
                            Apply to all rooms
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {ROOM_WALL_FINISHES.map(f => (
                            <button key={f} onClick={() => setGlobalWallFinish(f)}
                              className={`py-2 px-3 rounded-xl border text-[10px] font-medium text-left transition-all ${
                                globalWallFinish === f
                                  ? "border-[#C5A880] bg-[#FAF6EE] text-[#3D3A36] font-bold"
                                  : "border-[#EBE6DD] text-stone-500 hover:border-[#D9CBB6]"
                              }`}>
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* ── RIGHT: Per-room customization ── */}
                    <div className="space-y-5">
                      <div className="bg-white border border-[#EBE6DD] p-5 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <Edit3 className="w-4 h-4 text-[#C5A880]" />
                          <span className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Per-Room Customization</span>
                        </div>
                        <p className="text-[10px] text-stone-400 font-mono mb-4">Each room inherits global settings. Click Edit to override individually.</p>
                        <div className="space-y-3">
                          {allRooms.map((room, i) => {
                            const config = roomConfigs[room.id] ?? DEFAULT_ROOM_CONFIG;
                            return (
                              <div key={room.id}
                                className="border border-[#EBE6DD] rounded-xl p-4 bg-[#FAF8F5] flex items-start justify-between gap-3 hover:border-[#D9CBB6] transition-all">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  <div className="w-8 h-8 rounded-full bg-[#E9DCC9] border border-[#D9CBB6] flex items-center justify-center flex-shrink-0 text-[11px] font-mono font-bold text-[#7B746C]">{i + 1}</div>
                                  <div className="flex-1 min-w-0">
                                    <span className="font-serif text-xs font-bold uppercase tracking-wide text-[#3D3A36] block truncate">{room.name}</span>
                                    <div className="mt-1.5 flex flex-wrap gap-1">
                                      <span className="text-[9px] bg-white border border-[#EBE6DD] text-stone-500 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">{config.wallFinish}</span>
                                      <span className="text-[9px] bg-white border border-[#EBE6DD] text-stone-500 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">{config.lightingMood}</span>
                                    </div>
                                    {config.extras.length > 0 && (
                                      <div className="mt-1 flex flex-wrap gap-1">
                                        {config.extras.slice(0, 3).map(e => (
                                          <span key={e} className="text-[8px] bg-[#FAF6EE] border border-[#E9DCC9]/50 text-[#C5A880] px-1.5 py-0.5 rounded-full font-mono">{e}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button onClick={() => setEditingRoom({ id: room.id, name: room.name })}
                                  className="flex-shrink-0 px-3 py-1.5 border border-[#C5A880]/40 text-[#C5A880] hover:bg-[#FAF6EE] rounded-lg text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 transition-colors">
                                  <Edit3 className="w-3 h-3" /> Edit
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Generation summary */}
                      <div className="bg-gradient-to-br from-[#FAF6EE] to-[#F1ECE1] border border-[#EBE6DD] p-5 rounded-2xl">
                        <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-widest font-bold block mb-3">Generation Summary</span>
                        <div className="space-y-2 text-xs text-stone-600 font-mono">
                          <div className="flex justify-between"><span>Style:</span><strong className="text-[#3D3A36] uppercase">{aestheticStyle}</strong></div>
                          <div className="flex justify-between"><span>Location:</span><strong className="text-[#3D3A36]">{location.split(",")[0]}</strong></div>
                          <div className="flex justify-between"><span>Furnishing:</span><strong className="text-[#3D3A36]">{furnished ? "Fully Furnished" : "Shell Only"}</strong></div>
                          <div className="flex justify-between"><span>Default View:</span><strong className="text-[#3D3A36] capitalize">{globalTimeOfDay}</strong></div>
                          <div className="flex justify-between"><span>Rooms to render:</span><strong className="text-[#3D3A36]">{allRooms.length} rooms × 2 views</strong></div>
                          <div className="flex justify-between border-t border-[#E9DCC9] pt-2 mt-1">
                            <span>Total AI renders:</span>
                            <strong className="text-[#C5A880]">{allRooms.length * 2} images</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Generate CTA */}
                  <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-[#3D3A36]">Ready to generate AI interior renders?</h3>
                      <p className="text-xs text-stone-400 mt-1">
                        {GEMINI_API_KEY
                          ? "Gemini will create photorealistic day & night renders for each room based on your preferences."
                          : "No API key — renders will use high-quality stock fallback images."}
                      </p>
                    </div>
                    <button onClick={generateAllRoomImages} disabled={generatingImages}
                      className="flex-shrink-0 px-8 py-3.5 bg-[#C5A880] hover:bg-[#3D3A36] disabled:opacity-60 text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl shadow flex items-center gap-2">
                      {generatingImages
                        ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Generating…</span></>
                        : <><Sparkles className="w-4 h-4" /><span>Generate All Room Renders</span></>}
                    </button>
                  </div>

                  {/* Generation progress */}
                  {generatingImages && (
                    <div className="bg-white border border-[#EBE6DD] p-6 rounded-2xl shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#C5A880] uppercase tracking-wider font-bold">AI Render Progress</span>
                        <span className="font-mono text-sm font-bold text-[#3D3A36]">{generationProgress}%</span>
                      </div>
                      <div className="h-2 bg-[#FAF8F5] rounded-full overflow-hidden border border-[#EBE6DD]">
                        <div className="h-full bg-gradient-to-r from-[#C5A880] to-[#E9DCC9] rounded-full transition-all duration-300" style={{ width: `${generationProgress}%` }} />
                      </div>
                      <p className="text-xs text-stone-500 font-mono">{generationLabel}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {allRooms.map(room => {
                          const imgs = generatedImages[room.id];
                          const done = imgs?.day !== undefined && imgs?.day !== null;
                          return (
                            <div key={room.id} className={`p-2.5 rounded-xl border text-[10px] font-mono flex items-center gap-2 ${done ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#EBE6DD] bg-[#FAF8F5] text-stone-400"}`}>
                              {done ? <Check className="w-3 h-3" /> : <Loader2 className="w-3 h-3 animate-spin" />}
                              <span className="truncate">{room.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── STEP 5: ROOM DESIGN ──────────────────────────────────────── */}
              {projectStep === "room-design" && (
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
                        const isSel = selectedRoomId === room.id;
                        return (
                          <button key={room.id} onClick={() => setSelectedRoomId(room.id)}
                            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border text-[11px] font-medium transition-all ${
                              isSel ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
                                    : "bg-white border-[#EBE6DD] text-stone-500 hover:border-[#C5A880] hover:text-[#3D3A36]"
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${hasImg ? "bg-emerald-400" : "bg-stone-300"}`} />
                            <span>{i + 1}. {room.name}</span>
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
                                <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-mono font-bold shadow-md transition-all ${
                                  isSel ? "bg-[#C5A880] text-white border-white"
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
                      {(() => {
                        const activeRoom = allRooms.find(r => r.id === selectedRoomId);
                        const config = roomConfigs[selectedRoomId] ?? DEFAULT_ROOM_CONFIG;
                        if (!activeRoom) return null;
                        return (
                          <div className="mt-4 p-4 bg-[#FAF8F5] border border-[#EBE6DD] rounded-xl space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-serif text-xs font-bold uppercase tracking-wide text-[#3D3A36]">{activeRoom.name}</span>
                              <button onClick={() => setEditingRoom({ id: activeRoom.id, name: activeRoom.name })}
                                className="text-[9px] font-mono uppercase tracking-wider text-[#C5A880] flex items-center gap-1 hover:underline">
                                <Edit3 className="w-2.5 h-2.5" /> Edit
                              </button>
                            </div>
                            <div className="text-[9px] font-mono text-stone-400 space-y-0.5">
                              <div>Wall: {config.wallFinish}</div>
                              <div>Floor: {config.flooringStyle}</div>
                              <div>Light: {config.lightingMood}</div>
                              {config.extras.length > 0 && <div>+ {config.extras.join(", ")}</div>}
                            </div>
                          </div>
                        );
                      })()}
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
                                  {allRooms.find(r => r.id === selectedRoomId)?.name ?? selectedRoomId}
                                </span>
                                <span className="text-white/70 text-[10px] font-mono">
                                  {(roomConfigs[selectedRoomId] ?? DEFAULT_ROOM_CONFIG).wallFinish} · {(roomConfigs[selectedRoomId] ?? DEFAULT_ROOM_CONFIG).flooringStyle}
                                </span>
                              </div>
                              <button
                                onClick={() => regenerateSingleRoom(selectedRoomId, allRooms.find(r => r.id === selectedRoomId)?.name ?? selectedRoomId)}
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
                          <button onClick={() => setProjectStep("walkthrough")}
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
                                <div className={`absolute bottom-0 left-0 right-0 py-1 px-2 text-[9px] font-mono uppercase tracking-wider truncate ${isDayMode ? "bg-white/85 text-stone-600" : "bg-black/60 text-white"}`}>
                                  {room.name}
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
              )}

              {/* ── STEP 6: WALKTHROUGH ──────────────────────────────────────── */}
              {projectStep === "walkthrough" && (
                <motion.div key="step-walkthrough" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="text-center max-w-xl mx-auto space-y-2">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold px-2 py-0.5 bg-[#FAF6EE] border border-[#E9DCC9]/50 rounded-full">Step 06 • Interactive Flythrough</span>
                    <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">3D Cinematic Walkthrough Flight</h2>
                    <p className="text-xs text-[#9A938A]">Take an interactive tour inside your styled space. Toggle cinematic day/night conditions.</p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
                    <div className="lg:col-span-8 bg-white border border-[#EBE6DD] p-5 rounded-3xl flex flex-col shadow-sm">
                      <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-stone-200">
                        <img
                          src={currentRoomImg}
                          alt="Walkthrough"
                          className={`w-full h-full object-cover transition-all duration-[2000ms] linear ${isPlayingWalkthrough ? "scale-110 translate-y-3" : "scale-100"}`}
                          style={{ filter: isDayMode ? "none" : "brightness(0.6) contrast(1.1) sepia(0.25)" }}
                        />
                        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                          <span className="bg-black/75 backdrop-blur-md text-[#E9DCC9] border border-stone-700/60 font-mono text-[9.5px] uppercase px-3 py-1.5 rounded-full tracking-wider">
                            Walk Speed: 1.0x • Node: <span className="text-white font-bold">{(allRooms.find(r => r.id === selectedRoomId)?.name ?? selectedRoomId).toUpperCase()}</span>
                          </span>
                          <div className="flex bg-black/80 backdrop-blur border border-stone-700/60 p-1 rounded-full text-[9px] font-mono">
                            <button onClick={() => setIsDayMode(true)} className={`px-3 py-1 rounded-full flex items-center gap-1 ${isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}><Sun className="w-3 h-3" /><span>Day</span></button>
                            <button onClick={() => setIsDayMode(false)} className={`px-3 py-1 rounded-full flex items-center gap-1 ${!isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}><Moon className="w-3 h-3" /><span>Night</span></button>
                          </div>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4 bg-black/75 backdrop-blur border border-[#E9DCC9]/15 p-4 rounded-xl text-[10px] font-mono text-stone-300">
                          <div className="flex justify-between items-center mb-1"><span>Camera Flight path progress</span><span>{walkthroughProgress}%</span></div>
                          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full bg-[#C5A880] rounded-full" style={{ width: `${walkthroughProgress}%` }} /></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-4 border-t border-stone-100 mt-4">
                        <button onClick={() => setIsPlayingWalkthrough(!isPlayingWalkthrough)}
                          className="px-6 py-2.5 bg-[#C5A880] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors shadow">
                          {isPlayingWalkthrough ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          <span>{isPlayingWalkthrough ? "Pause" : "Start Cinematic Flytour"}</span>
                        </button>
                        <button onClick={() => { setWalkthroughProgress(0); setIsPlayingWalkthrough(false); }}
                          className="px-4 py-2 border border-stone-200 hover:bg-stone-50 rounded-xl text-xs font-mono font-semibold tracking-wider text-[#7B746C] uppercase transition-colors">
                          Reset
                        </button>
                      </div>
                    </div>
                    <div className="lg:col-span-4 bg-white border border-[#EBE6DD] p-6 rounded-3xl flex flex-col shadow-sm">
                      <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold mb-3 block">Flythrough Waypoints</span>
                      <div className="space-y-2 font-mono text-xs flex-grow">
                        {allRooms.map(room => (
                          <button key={room.id} onClick={() => setSelectedRoomId(room.id)}
                            className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                              selectedRoomId === room.id
                                ? "border-[#C5A880] bg-[#FAF6EE] text-[#3D3A36] font-bold"
                                : "border-[#EBE6DD]/60 hover:bg-[#FAF8F5] text-stone-500"
                            }`}>
                            <span className="uppercase tracking-wider truncate">{room.name}</span>
                            <Camera className="w-4 h-4 text-[#C5A880] flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                      <button onClick={() => setProjectStep("cost")}
                        className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1 shadow-sm">
                        <span>Examine Cost Billings</span><ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 7: COST ─────────────────────────────────────────────── */}
              {projectStep === "cost" && (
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
                      <button onClick={() => setProjectStep("export")}
                        className="w-full mt-6 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1 shadow">
                        <span>Finalize & Export Files</span><ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 8: EXPORT ───────────────────────────────────────────── */}
              {projectStep === "export" && (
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
                        <button onClick={() => { setExportSuccess(false); setProjectStep("upload-plan"); }} className="px-5 py-2 border border-stone-200 rounded-lg text-[10px] font-mono uppercase tracking-widest text-[#C5A880]">Revise Steps</button>
                        <button onClick={() => { setExportSuccess(false); setActiveProject(null); }} className="px-5 py-2 bg-[#C5A880] hover:bg-[#3D3A36] rounded-lg text-[10px] font-mono uppercase tracking-widest text-white font-bold">Return to Dashboard</button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border border-[#EBE6DD] p-8 rounded-3xl space-y-6 shadow-sm">
                      <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-wider font-bold block border-b border-[#FAF5EE] pb-2">Included Elements Checklist:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { state: exportPDF, setter: setExportPDF, icon: FileText, label: "PDF Estimate Report",          sub: "Cost invoice layout list" },
                          { state: exportHD,  setter: setExportHD,  icon: Eye,      label: "UHD Jpeg Renders Bundle",       sub: "AI-generated room images" },
                          { state: exportCAD, setter: setExportCAD, icon: Layers,   label: "CAD Vector Contours (DXF)",     sub: "AutoCAD or Planner 5D" },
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
                            <input type="checkbox" checked={state} onChange={() => {}} className="h-4 w-4 accent-[#C5A880]" />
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
              )}

            </AnimatePresence>
          </div>
        )}
      </main>

      {/* ── ROOM EDIT MODAL ── */}
      {editingRoom && (
        <RoomEditModal
          roomName={editingRoom.name}
          config={roomConfigs[editingRoom.id] ?? DEFAULT_ROOM_CONFIG}
          onSave={config => {
            setRoomConfigs(prev => ({ ...prev, [editingRoom.id]: config }));
            if (generatedImages[editingRoom.id] !== undefined) {
              regenerateSingleRoom(editingRoom.id, editingRoom.name);
            }
          }}
          onClose={() => setEditingRoom(null)}
        />
      )}

      {/* ── WAYPOINT IMAGE POPUP ── */}
      {activeWaypointRoom && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
          onClick={() => setActiveWaypointRoom(null)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl overflow-hidden border border-[#EBE6DD] shadow-2xl max-w-2xl w-full"
            onClick={e => e.stopPropagation()}>
            <div className="relative aspect-video bg-stone-100">
              <img
                src={
                  generatedImages[activeWaypointRoom]?.[isDayMode ? "day" : "night"] ??
                  getRoomFallback(allRooms.find(r => r.id === activeWaypointRoom)?.name ?? activeWaypointRoom, isDayMode ? "day" : "night")
                }
                alt="Room render"
                className="w-full h-full object-cover"
              />
              <button onClick={() => setActiveWaypointRoom(null)}
                className="absolute top-4 right-4 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow border border-stone-200 text-stone-500 hover:text-red-400">
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-white font-serif text-sm font-bold uppercase tracking-wide">
                    {allRooms.find(r => r.id === activeWaypointRoom)?.name}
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
      )}

      <footer className="w-full py-6 bg-white border-t border-[#EBE6DD] text-center font-mono text-[9px] tracking-widest text-[#9A938A] uppercase mt-12">
        © 2026 Atelier.studio Space Architect Suite • Licensed to client Dilip Chavda • Made with luxury design values
      </footer>
    </div>
  );
}