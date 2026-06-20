export interface StepMeta {
  id: string;
  num: string;
  label: string;
  desc: string;
}

export const ATELIER_STEPS: StepMeta[] = [
  { id: "upload-plan", num: "01", label: "Upload Plan", desc: "Upload and calibrate floor drawing parameters" },
  { id: "ai-analysis", num: "02", label: "AI Analysis", desc: "Run vision networks to detect room structure vectors" },
  { id: "house-overview", num: "03", label: "House Overview", desc: "Interact with fully isolated spatial hotspots" },
  { id: "bedroom-designer", num: "04", label: "Bedroom Designer", desc: "Style bed frames, wardrobes, lighting and flooring" },
  { id: "kitchen-designer", num: "05", label: "Kitchen Designer", desc: "Style cabinetry layout, backsplashes and workspace" },
  { id: "bathroom-designer", num: "06", label: "Bathroom Designer", desc: "Style tub fixtures, backlights, vanity and wall tiles" },
  { id: "living-designer", num: "07", label: "Living Designer", desc: "Style sofa modules, TV slatted backdrops and lamps" },
  { id: "garden-designer", num: "08", label: "Garden Designer", desc: "Configure pergolas, water ponds and cozy pathways" },
  { id: "compare-designs", num: "09", label: "Compare Designs", desc: "Review 4 signature style combinations side-by-side" },
  { id: "walkthrough", num: "10", label: "3D Walkthrough", desc: "Run active pan-flight walkthroughs (day & night)" },
  { id: "cost-estimation", num: "11", label: "Cost Estimation", desc: "Interact with budget sliders and material cost lists" },
  { id: "export-project", num: "12", label: "Export Project", desc: "Package DXF CAD vectors, reports and HD bundles" },
];

export const STYLE_PRESETS = [
  { id: "modern", label: "Striking Modern", desc: "Industrial metal rails, linear gray beams, concrete highlights" },
  { id: "luxury", label: "Modern Luxury", desc: "Polished golden brass trims, Calacatta marble, premium velvet layer" },
  { id: "minimalist", label: "Nordic Minimalist", desc: "Limewashed clay walls, soft beige accents, negative space purity" },
  { id: "scandinavian", label: "Scandinavian Cozy", desc: "White-oiled ash woods, textured bouclé textures, natural foliage" }
];

export interface RoomPreset {
  id: string;
  name: string;
  area: string;
  furniture: string[];
  lighting: string[];
}

export const ROOM_PRESETS: Record<string, RoomPreset> = {
  bedroom: {
    id: "bedroom",
    name: "Master Suite",
    area: "380 sq.ft",
    furniture: [
      "Custom King-size winged storage platform",
      "Tall sliding smoke-tinted wardrobes panel",
      "Dual Travertine custom side pedestals"
    ],
    lighting: [
      "Perimeter concealed LED glow channels",
      "Low hanging warm brass pendants",
      "Soft bedhead reading task spotlights"
    ]
  },
  kitchen: {
    id: "kitchen",
    name: "Chef's Kitchen",
    area: "290 sq.ft",
    furniture: [
      "Dual waterfalls marble island counter",
      "Flush soft-close ash custom cupboards",
      "Hidden integrated pull-out pantry drawer"
    ],
    lighting: [
      "Under-cabinet white linear tracks",
      "Minimalist glass drop ceiling light trio",
      "Kickboard ambient night guide LEDs"
    ]
  },
  bathroom: {
    id: "bathroom",
    name: "Grand Bath Oasis",
    area: "140 sq.ft",
    furniture: [
      "Freestanding solid resin soaking bathtub",
      "Double floating Terrazzo counter sinks",
      "Full height fluted backwood wall shelvings"
    ],
    lighting: [
      "Circular vanity halo backlighting",
      "Dimmable vapor-proof ambient spa glow",
      "Stretched translucent ceiling frame sky"
    ]
  },
  living: {
    id: "living",
    name: "Double-Height Lounge",
    area: "550 sq.ft",
    furniture: [
      "Modular performance raw bouclé sectional sofa",
      "Bookmatched Arabescato stone television wall",
      "Abstract asymmetrical wood nesting tea-tables"
    ],
    lighting: [
      "Slender curved minimalist metal arch lamp",
      "Recessed architectural deep-glare dropspots",
      "Slatted screen golden backlight modules"
    ]
  },
  garden: {
    id: "garden",
    name: "Sunset Patio Garden",
    area: "610 sq.ft",
    furniture: [
      "Teak slatted weather proof corner couch",
      "Floating modern anthracite metal pergola",
      "Rough black basalt fire bowl pit"
    ],
    lighting: [
      "Upward bark accent tree lighting spotlights",
      "Water cascade shimmering glow fixtures",
      "Step underside pathway step guide LEDs"
    ]
  }
};

export const SAMPLE_BLUEPRINTS = [
  { name: "Aero Seaface Penthouse", type: "3 BHK PDF", size: "12.8 MB", url: "https://images.unsplash.com/photo-1541123437800-1bb83174c325?auto=format&fit=crop&q=80&w=800" },
  { name: "Tri-Level Concrete Villa", type: "4 BHK DWG", size: "41.5 MB", url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800" },
  { name: "Cozy Nordic Forest Cabin", type: "1 BHK PNG", size: "4.2 MB", url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800" }
];

export const STYLE_ROOM_MATRIX: Record<string, Record<string, string>> = {
  bedroom: {
    modern: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800",
    luxury: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=800",
    minimalist: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&q=80&w=800",
    scandinavian: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800"
  },
  kitchen: {
    modern: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800",
    luxury: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
    minimalist: "https://images.unsplash.com/photo-1522441815192-d9f04eb0615c?auto=format&fit=crop&q=80&w=800",
    scandinavian: "https://images.unsplash.com/photo-1565538810844-1e119412e866?auto=format&fit=crop&q=80&w=800"
  },
  bathroom: {
    modern: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800",
    luxury: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800",
    minimalist: "https://images.unsplash.com/photo-1620626011761-996317b69763?auto=format&fit=crop&q=80&w=800",
    scandinavian: "https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&q=80&w=800"
  },
  living: {
    modern: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800",
    luxury: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&q=80&w=800",
    minimalist: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=800",
    scandinavian: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&q=80&w=800"
  },
  garden: {
    modern: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&q=80&w=800",
    luxury: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800",
    minimalist: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=800",
    scandinavian: "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=800"
  }
};
