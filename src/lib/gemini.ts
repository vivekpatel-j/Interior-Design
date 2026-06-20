import { GoogleGenAI } from "@google/genai";

// ─── Model config ─────────────────────────────────────────────────────────────
const PRIMARY_MODEL =
  (import.meta as any).env?.VITE_GEMINI_MODEL ?? "gemini-2.5-flash";

const MODEL_FALLBACK_CHAIN = Array.from(
  new Set([PRIMARY_MODEL, "gemini-2.0-flash-lite", "gemini-1.5-flash"])
);

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProjectType =
  | "residential_house"
  | "apartment"
  | "hotel_room"
  | "restaurant"
  | "office"
  | "retail"
  | "unknown";

export interface RoomPosition {
  x: number; // 0–100, percentage from left of the image
  y: number; // 0–100, percentage from top of the image
}

export interface AnalyzedRoom {
  id: string;
  type: string;
  count: number;
  confidence: number; // 0–1
  notes?: string;
  highlight?: boolean; // show in green (special features like terrace)
  position?: RoomPosition; // approximate center point on the floor plan image
}

export interface FloorPlanAnalysis {
  projectType: ProjectType;
  projectTypeLabel: string;
  totalArea?: string;
  rooms: AnalyzedRoom[];
  highlights: string[];
  warnings: string[];
  rawDescription: string;
  modelUsed?: string;
}

// ─── Prompt ───────────────────────────────────────────────────────────────────

const ANALYSIS_PROMPT = `You are an expert architectural and interior design analyst. Analyze this floor plan image thoroughly.

Return your response as a valid JSON object with EXACTLY this structure (raw JSON only, no markdown, no backticks, no explanation before or after):

{
  "projectType": "<one of: residential_house | apartment | hotel_room | restaurant | office | retail | unknown>",
  "projectTypeLabel": "<short human label e.g. 'Modern Duplex Apartment' or 'Pizza Restaurant'>",
  "totalArea": "<dimensions if visible e.g. '5520 × 3400 mm', or null>",
  "rooms": [
    {
      "id": "<slug e.g. bedroom_1>",
      "type": "<room name e.g. 'Bedroom', 'Kitchen', 'Double Height Lounge', 'Pizza Oven Area'>",
      "count": <integer>,
      "confidence": <0.0 to 1.0>,
      "notes": "<optional short note, e.g. specific features, fixtures, or dimensions visible for this room>",
      "highlight": <true if this is a special/unique feature, false otherwise>,
      "position": { "x": <0-100, percentage from LEFT edge of the image to the center of this room>, "y": <0-100, percentage from TOP edge of the image to the center of this room> }
    }
  ],
  "highlights": ["<notable design feature>"],
  "warnings": ["<anything uncertain>"],
  "rawDescription": "<2-3 sentence summary of what this floor plan shows>"
}

Rules:
- Identify ALL spaces: bedrooms, bathrooms, kitchens, lounges, corridors, terraces, storage, service areas, etc.
- For commercial spaces: identify kitchen zones, seating areas, counters, storage, entry.
- confidence: 0.9+ = clearly labeled, 0.6-0.9 = inferred, below 0.6 = uncertain
- Set highlight:true for special spaces (terraces, gardens, double-height, special features)
- position.x and position.y are REQUIRED for every room — estimate the center point of that room within the image as a percentage of image width/height (0 = left/top edge, 100 = right/bottom edge). Be as accurate as possible based on the visible layout.
- If multiple rooms of the same type exist (e.g. count > 1) and they are in different locations, still pick ONE representative center position for the waypoint, or split them into separate room entries with distinct ids (e.g. bedroom_1, bedroom_2) and count:1 each if their positions differ meaningfully.
- If the image is too low quality or not a floor plan, set projectType to "unknown"
- Return ONLY the JSON object, nothing else.`;

// ─── Progress step labels ────────────────────────────────────────────────────

export const ANALYSIS_STEPS = [
  { pct: 12, label: "Parsing image geometry & resolution…" },
  { pct: 28, label: "Detecting spatial boundaries & walls…" },
  { pct: 44, label: "Isolating room nodes & door clear paths…" },
  { pct: 61, label: "Classifying spaces with neural network…" },
  { pct: 76, label: "Mapping plumbing & service zones…" },
  { pct: 88, label: "Indexing garden & terrace boundaries…" },
  { pct: 96, label: "Finalising layout geometry index…" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.toLowerCase().includes("quota")
  );
}

function extractRetryDelaySeconds(err: unknown): number | null {
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/retryDelay["']?\s*[:=]\s*["']?(\d+(?:\.\d+)?)s/i);
  return match ? parseFloat(match[1]) : null;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Spread rooms evenly in a grid if the AI didn't return a position for one
function fallbackPosition(index: number, total: number): RoomPosition {
  const cols = Math.ceil(Math.sqrt(total || 1));
  const rows = Math.ceil((total || 1) / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  const x = ((col + 0.5) / cols) * 100;
  const y = ((row + 0.5) / rows) * 100;
  return { x, y };
}

// ─── Main export ──────────────────────────────────────────────────────────────

export async function analyzeFloorPlan(
  base64Image: string,
  mimeType: "image/jpeg" | "image/png" | "image/webp",
  apiKey: string,
  onProgress?: (pct: number, label: string) => void
): Promise<FloorPlanAnalysis> {
  const ai = new GoogleGenAI({ apiKey });

  let stepIndex = 0;
  const stepTimings = [350, 550, 500, 700, 500, 450, 400];
  let progressDone = false;

  function tickProgress() {
    if (progressDone || stepIndex >= ANALYSIS_STEPS.length) return;
    const step = ANALYSIS_STEPS[stepIndex];
    onProgress?.(step.pct, step.label);
    stepIndex++;
    if (stepIndex < ANALYSIS_STEPS.length) {
      setTimeout(tickProgress, stepTimings[stepIndex - 1] ?? 500);
    }
  }
  tickProgress();

  const contents = [
    {
      role: "user" as const,
      parts: [
        { inlineData: { mimeType, data: base64Image } },
        { text: ANALYSIS_PROMPT },
      ],
    },
  ];

  let rawText = "";
  let modelUsed = "";
  let lastError: unknown = null;

  outer: for (const model of MODEL_FALLBACK_CHAIN) {
    const maxAttemptsPerModel = 2;
    for (let attempt = 1; attempt <= maxAttemptsPerModel; attempt++) {
      try {
        console.log(`[gemini] Attempt ${attempt} with model: ${model}`);
        const response = await ai.models.generateContent({ model, contents });
        rawText = response.text ?? "";
        modelUsed = model;
        break outer;
      } catch (err) {
        lastError = err;
        console.error(
          `[gemini] Error with model ${model}, attempt ${attempt}:`,
          err instanceof Error ? err.message : err
        );
        if (!isQuotaError(err)) break;
        if (attempt < maxAttemptsPerModel) {
          const suggested = extractRetryDelaySeconds(err);
          const waitMs = Math.min((suggested ?? 5) * 1000, 20000);
          await sleep(waitMs);
          continue;
        }
      }
    }
  }

  progressDone = true;

  if (!rawText) {
    if (lastError && isQuotaError(lastError)) {
      throw new Error(
        "Gemini quota exceeded on all configured models. Your API project may not have free-tier access enabled, or billing isn't linked. Check https://ai.dev/rate-limit and your Google Cloud billing settings."
      );
    }
    throw new Error(
      `Gemini request failed: ${
        lastError instanceof Error ? lastError.message : String(lastError)
      }`
    );
  }

  onProgress?.(98, "Parsing AI response…");

  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed: Partial<FloorPlanAnalysis> & { rooms?: Partial<AnalyzedRoom>[] };
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Gemini returned non-JSON. Preview: ${rawText.slice(0, 200)}`);
  }

  const rawRooms = parsed.rooms ?? [];
  const rooms: AnalyzedRoom[] = rawRooms.map((r, i) => {
    const pos =
      r.position &&
      typeof r.position.x === "number" &&
      typeof r.position.y === "number"
        ? {
            x: Math.min(100, Math.max(0, r.position.x)),
            y: Math.min(100, Math.max(0, r.position.y)),
          }
        : fallbackPosition(i, rawRooms.length);

    return {
      id: r.id ?? `room_${i}`,
      type: r.type ?? "Unknown Space",
      count: r.count ?? 1,
      confidence: r.confidence ?? 0.7,
      notes: r.notes,
      highlight: r.highlight ?? false,
      position: pos,
    };
  });

  onProgress?.(100, "Done");

  return {
    projectType: (parsed.projectType as ProjectType) ?? "unknown",
    projectTypeLabel: parsed.projectTypeLabel ?? "Unknown Project",
    totalArea: parsed.totalArea ?? undefined,
    rooms,
    highlights: parsed.highlights ?? [],
    warnings: parsed.warnings ?? [],
    rawDescription: parsed.rawDescription ?? "",
    modelUsed,
  };
}