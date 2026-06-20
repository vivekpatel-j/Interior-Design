import type { Project, RoomConfig } from "../types/dashboard.types";

// ── Default room config ──────────────────────────────────────────────────────
export const DEFAULT_ROOM_CONFIG: RoomConfig = {
  wallFinish: "Alabaster Clay",
  flooringStyle: "Warm Oak Engineered Hardwood",
  lightingMood: "Warm Ambient 2700K",
  furnitureStyle: "Custom Bespoke",
  colorAccent: "#C5A880",
  extras: [],
};

export const ROOM_WALL_FINISHES = [
  "Alabaster Clay",
  "Organic Sage",
  "Sanddrift Ochre",
  "Terracotta Stone",
  "Midnight Slate",
  "Pearl White Limewash",
  "Dusty Blush Rose",
  "Deep Forest Green",
];

export const FLOORING_STYLES = [
  "Warm Oak Engineered Hardwood",
  "Italian Calacatta Marble",
  "Herringbone Walnut Parquet",
  "Large Format Concrete Tiles",
  "Hand-Scraped Teak Boards",
  "Terrazzo with Brass Inlays",
];

export const LIGHTING_MOODS = [
  "Warm Ambient 2700K",
  "Cool Task 4000K",
  "Dramatic Accent Spotlights",
  "Diffused Cove Lighting",
  "Statement Pendant Array",
  "Backlit Panel Glow",
];

export const AESTHETIC_STYLES = [
  { id: "modern", label: "Modern", desc: "Clean geometry, open flow" },
  { id: "luxury", label: "Luxury", desc: "Opulent materials, grandeur" },
  { id: "minimalist", label: "Minimalist", desc: "Less is more, silence" },
  {
    id: "scandinavian",
    label: "Scandinavian",
    desc: "Hygge warmth, birch & linen",
  },
  {
    id: "industrial",
    label: "Industrial",
    desc: "Raw concrete, exposed steel",
  },
  { id: "biophilic", label: "Biophilic", desc: "Nature woven into structure" },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "proj-1",
    name: "Pacific Crest Penthouse",
    type: "Modern Minimalist Duplex",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800",
    progress: 75,
    status: "3D Walkthrough Active",
    style: "Minimalist",
    date: "A few hours ago",
    notes:
      "Focused on low-lying ash custom joinery and seamless warm microcement floor slabs.",
  },
  {
    id: "proj-2",
    name: "Bel-Air Heritage Hideaway",
    type: "Grand Luxury Mansion Suite",
    image:
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800",
    progress: 100,
    status: "Export Package Ready",
    style: "Luxury",
    date: "Yesterday",
    notes:
      "Calacatta stone waterfalls and brass finishes aligned to standard grid calibration.",
  },
  {
    id: "proj-3",
    name: "Kyoto Forest Chalet",
    type: "Scandinavian Cozy Cabin",
    image:
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800",
    progress: 30,
    status: "Layout Vector Scanning",
    style: "Scandinavian",
    date: "3 days ago",
    notes:
      "White-oiled ash flooring and textured bouclé reading nooks in garden elevation.",
  },
];

export const SHOWROOM_PALETTES = [
  {
    name: "Alabaster Clay",
    primary: "#F5F2EB",
    secondary: "#D9CBB6",
    text: "Organic & Warm Sand tones for quiet foyers",
  },
  {
    name: "Organic Sage",
    primary: "#E9ECE1",
    secondary: "#BAC7A7",
    text: "Restorative soft green with clay undertones",
  },
  {
    name: "Cosmic Walnut",
    primary: "#ECE4DA",
    secondary: "#8E7A63",
    text: "Deep earthy chocolate paired with ivory base",
  },
  {
    name: "Classic Terracotta",
    primary: "#F9ECE4",
    secondary: "#D78E76",
    text: "Warm Mediterranean sun baked earthen bricks",
  },
];

// ── Fallback stock images ─────────────────────────────────────────────────────
export const ROOM_FALLBACK: Record<string, Record<string, string>> = {
  bedroom: {
    day: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&q=80&w=1200",
  },
  kitchen: {
    day: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1556909172-54557c7e4fb7?auto=format&fit=crop&q=80&w=1200",
  },
  bathroom: {
    day: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=1200",
  },
  living: {
    day: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1200",
  },
  garden: {
    day: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1444927714506-8492d94b4e3d?auto=format&fit=crop&q=80&w=1200",
  },
  dining: {
    day: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1613252036716-5b0a2f3f3353?auto=format&fit=crop&q=80&w=1200",
  },
  office: {
    day: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&q=80&w=1200",
    night:
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&q=80&w=1200",
  },
};

export const STEPS: { id: string; label: string }[] = [
  { id: "upload-plan", label: "Upload Plan" },
  { id: "ai-analysis", label: "AI Analysis" },
  { id: "house-overview", label: "House Overview" },
  { id: "preferences", label: "Preferences" },
  { id: "room-design", label: "Room Design" },
  { id: "walkthrough", label: "3D Walkthrough" },
  { id: "cost", label: "Cost Estimate" },
  { id: "export", label: "Export" },
];

export const DEFAULT_ROOMS: {
  id: string;
  name: string;
  position: { x: number; y: number };
}[] = [
  { id: "bedroom", name: "Bedroom", position: { x: 30, y: 30 } },
  { id: "kitchen", name: "Kitchen", position: { x: 70, y: 30 } },
  { id: "bathroom", name: "Bathroom", position: { x: 70, y: 70 } },
  { id: "living", name: "Living Room", position: { x: 30, y: 70 } },
  { id: "garden", name: "Garden", position: { x: 50, y: 85 } },
];

export const ROOM_EXTRA_OPTIONS = [
  "Smart lighting",
  "Underfloor heating",
  "Feature wall",
  "Built-in storage",
  "Skylights",
  "Indoor plants",
  "Fireplace",
  "Art display",
];
