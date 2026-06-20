// ── Dashboard domain types ───────────────────────────────────────────────────

export interface DashboardProps {
  onLogout: () => void;
}

export interface Project {
  id: string;
  name: string;
  type: string;
  image: string;
  progress: number;
  status: string;
  style: string;
  date: string;
  notes: string;
}

export interface RoomConfig {
  wallFinish: string;
  flooringStyle: string;
  lightingMood: string;
  furnitureStyle: string;
  colorAccent: string;
  extras: string[];
}

export interface AnalyzedRoom {
  id: string;
  type: string;
  count: number;
  notes: string;
  confidence: number;
  highlight: boolean;
  position?: { x: number; y: number };
}

export interface FloorPlanAnalysis {
  projectTypeLabel: string;
  totalArea?: string;
  rooms: AnalyzedRoom[];
  rawDescription: string;
  warnings: string[];
}

export type ProjectStep =
  | "upload-plan"
  | "ai-analysis"
  | "house-overview"
  | "preferences"
  | "room-design"
  | "walkthrough"
  | "cost"
  | "export";

export type DashboardTabId =
  | "dashboard"
  | "projects"
  | "library"
  | "pricing"
  | "settings";

export type TimeOfDay = "day" | "night";

export type CurrencyCode = "INR" | "USD";

export interface RoomListItem {
  id: string;
  name: string;
  position?: { x: number; y: number };
}

export interface GeneratedRoomImages {
  day: string | null;
  night: string | null;
}

// ── Hi3D 3D Model Generation (PER ROOM) ──────────────────────────────────────

export type Hi3DGenerationStage =
  | "idle"
  | "auth"
  | "submit"
  | "created"
  | "queueing"
  | "processing"
  | "success"
  | "failed";

export interface Hi3DModelState {
  stage: Hi3DGenerationStage;
  taskId: string | null;
  modelUrl: string | null; // GLB URL from Hi3D (valid 1 hour)
  coverUrl: string | null; // preview image URL
  message: string;
  error: string | null;
  startedAt: number | null; // timestamp for elapsed timer
}

/** Map of roomId → its own independent 3D generation state */
export type RoomHi3DModels = Record<string, Hi3DModelState>;

export const IDLE_HI3D_STATE: Hi3DModelState = {
  stage: "idle",
  taskId: null,
  modelUrl: null,
  coverUrl: null,
  message: "Ready to generate",
  error: null,
  startedAt: null,
};
