import type {
  FloorPlanAnalysis,
  RoomConfig,
  TimeOfDay,
} from "../types/dashboard.types";

// ── ENV KEY: Vite exposes env vars via import.meta.env (no cast needed) ──────
export const GEMINI_API_KEY: string = import.meta.env.VITE_GEMINI_API_KEY ?? "";
export const GEMINI_MODEL: string =
  import.meta.env.VITE_GEMINI_MODEL ?? "gemini-2.5-flash";
export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

// ── Debug helper (remove in prod) ────────────────────────────────────────────
if (!GEMINI_API_KEY) {
  console.warn(
    "[InteriorAI] VITE_GEMINI_API_KEY is not set.\n" +
      "1. Add it to your .env.local file as: VITE_GEMINI_API_KEY=your_key_here\n" +
      "2. Restart the dev server (npm run dev)",
  );
} else {
  console.info("[InteriorAI] Gemini API key loaded ✓ model:", GEMINI_MODEL);
}

// ── JSON Schema for structured output ────────────────────────────────────────
// Forcing responseMimeType: "application/json" + responseSchema means Gemini
// emits raw JSON (no ```json fences to strip) and is far less likely to
// ramble before answering — which is what was eating the token budget.
const FLOOR_PLAN_SCHEMA = {
  type: "OBJECT",
  properties: {
    projectTypeLabel: { type: "STRING" },
    totalArea: { type: "STRING", nullable: true },
    rawDescription: { type: "STRING" },
    warnings: { type: "ARRAY", items: { type: "STRING" } },
    rooms: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          type: { type: "STRING" },
          count: { type: "INTEGER" },
          notes: { type: "STRING" },
          confidence: { type: "NUMBER" },
          highlight: { type: "BOOLEAN" },
          position: {
            type: "OBJECT",
            properties: {
              x: { type: "NUMBER" },
              y: { type: "NUMBER" },
            },
            required: ["x", "y"],
          },
        },
        required: ["id", "type", "count", "notes", "confidence", "highlight"],
      },
    },
  },
  required: ["projectTypeLabel", "rawDescription", "warnings", "rooms"],
};

// ── Safe JSON parsing ─────────────────────────────────────────────────────────
// If the model still truncates (rate limit, very large plan, etc.) this avoids
// throwing a bare "Unexpected end of JSON input" and instead gives a clear,
// actionable error — and tries a best-effort repair first.
function safeJsonParse<T>(raw: string): T {
  const cleaned = raw
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch (firstError) {
    // Attempt a best-effort repair: close any unterminated string/array/object
    // by trimming back to the last complete top-level structure.
    const repaired = attemptJsonRepair(cleaned);
    if (repaired) {
      try {
        return JSON.parse(repaired) as T;
      } catch {
        // fall through to throw below
      }
    }

    throw new Error(
      "Gemini returned an incomplete or malformed response (likely truncated " +
        "by the token limit). Please try again — if this keeps happening, the " +
        "floor plan image may be too complex for a single pass.\n\n" +
        `Raw error: ${(firstError as Error).message}`,
    );
  }
}

/** Best-effort repair for a JSON string that was cut off mid-object/array. */
function attemptJsonRepair(text: string): string | null {
  let result = text;

  // Strip a trailing incomplete key/value pair (e.g. `..."id":` with nothing after)
  result = result.replace(/,\s*"[^"]*"\s*:\s*$/, "");
  result = result.replace(/,\s*"[^"]*"\s*:\s*"[^"]*$/, "");

  // Count open vs close brackets/braces to know what to append
  const opens = { "{": 0, "[": 0 };
  let inString = false;
  let escapeNext = false;

  for (const ch of result) {
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === "\\") {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{") opens["{"]++;
    if (ch === "}") opens["{"]--;
    if (ch === "[") opens["["]++;
    if (ch === "]") opens["["]--;
  }

  // If we ended mid-string, close it
  if (inString) result += '"';

  // Remove a dangling trailing comma before we close things out
  result = result.replace(/,\s*$/, "");

  // Close any unclosed arrays/objects, innermost first is unknowable here,
  // so close arrays then objects — good enough for our schema shape.
  result += "]".repeat(Math.max(0, opens["["]));
  result += "}".repeat(Math.max(0, opens["{"]));

  return result;
}

/** Analyze a floor plan image — returns structured room data */
export async function apiAnalyzeFloorPlan(
  base64: string,
  mimeType: string,
  onProgress: (pct: number, label: string) => void,
): Promise<FloorPlanAnalysis> {
  onProgress(10, "Sending image to Gemini…");

  const prompt = `You are an expert interior designer and architect. Analyze this floor plan image.

Identify ALL spaces: bedrooms, bathrooms, kitchen, living areas, corridors, balconies, storage.
Set highlight=true for special/unique spaces.
Position x/y are percentages (0-100) of where the room appears on the plan image.
Respond with the data only — no extra commentary, no markdown fences.`;

  onProgress(25, "Parsing spatial geometry…");

  const res = await fetch(
    `${GEMINI_BASE}/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: mimeType, data: base64 } },
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          // Plenty of headroom for a detailed floor plan response.
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
          responseSchema: FLOOR_PLAN_SCHEMA,
          // Gemini 2.5 Flash spends tokens "thinking" before answering by
          // default — that was eating ~3500 of our 4096 token budget and
          // truncating the actual JSON. This is a straightforward extraction
          // task, so we turn thinking off entirely to keep the full budget
          // for the answer itself. NOTE: thinkingConfig must live inside
          // generationConfig — the API rejects it as a top-level field.
          thinkingConfig: {
            thinkingBudget: 0,
          },
        },
      }),
    },
  );

  onProgress(65, "Classifying room zones…");

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as any)?.error?.message ||
        `Gemini API returned ${res.status}. Check your VITE_GEMINI_API_KEY in .env.local`,
    );
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const text: string = candidate?.content?.parts?.[0]?.text ?? "";

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  // Surface truncation clearly instead of letting JSON.parse fail silently.
  if (candidate?.finishReason === "MAX_TOKENS") {
    console.warn(
      "[InteriorAI] Gemini response hit MAX_TOKENS — attempting repair. " +
        "If this happens often, raise maxOutputTokens further.",
    );
  }

  onProgress(85, "Mapping waypoints…");

  const parsed = safeJsonParse<FloorPlanAnalysis>(text);

  onProgress(100, "Analysis complete.");
  return parsed;
}

/** Generate a room interior image using Gemini image generation */
export async function apiGenerateRoomImage(
  roomName: string,
  config: RoomConfig,
  aestheticStyle: string,
  furnished: boolean,
  timeOfDay: TimeOfDay,
  location: string,
): Promise<string | null> {
  if (!GEMINI_API_KEY) return null;

  const prompt =
    `Photorealistic interior design render of a ${roomName} in ${aestheticStyle} style. ` +
    `Location: ${location}. ` +
    `Wall finish: ${config.wallFinish}. Flooring: ${config.flooringStyle}. ` +
    `Lighting: ${config.lightingMood}. Furniture style: ${config.furnitureStyle}. ` +
    `${furnished ? "Fully furnished with premium pieces." : "Unfurnished — raw architectural shell only."} ` +
    `${
      timeOfDay === "day"
        ? "Bright natural daylight streaming through large windows, airy atmosphere."
        : "Moody evening ambience, warm interior lamp glow, night atmosphere."
    } ` +
    (config.extras.length > 0
      ? `Special features: ${config.extras.join(", ")}. `
      : "") +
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
      },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.warn(
        "[InteriorAI] Image gen error:",
        (err as any)?.error?.message,
      );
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
