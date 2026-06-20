import { DesignStep, RoomDesignCard, DesignStyle, RoomHotspot, FeatureCard, PricingPlan } from "../types";

export const steps: DesignStep[] = [
  {
    number: "01",
    title: "Upload Floor Plan",
    description: "Upload your architectural layout in JPG, PNG, PDF, or raw CAD formats to get started."
  },
  {
    number: "02",
    title: "AI Analysis",
    description: "Our high-fidelity spatial models scan wall grids, detect exits, and label room functions."
  },
  {
    number: "03",
    title: "Explore Room Designs",
    description: "Instantly cycle through signature luxury materials, palette nodes, and furniture sets."
  },
  {
    number: "04",
    title: "View 3D Walkthrough",
    description: "Experience fully-realized cinematic views of your dream spaces prior to construction."
  }
];

export const roomCategories: RoomDesignCard[] = [
  {
    id: "bedroom",
    name: "Bedroom",
    description: "Elegant master suites balanced for sensory relaxation, custom linen textures, and quiet styling contours.",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "kitchen",
    name: "Kitchen",
    description: "State-of-the-art culinary centers combining professional-grade layouts with luxury marble slabs.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "bathroom",
    name: "Bathroom",
    description: "Spa-grade personal sanctuaries featuring bespoke stone vanities, brass fittings, and ambient light lanes.",
    image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "living-room",
    name: "Living Room",
    description: "Luxurious open reception lounges planned for architectural gravity and effortless hosting ease.",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "garden",
    name: "Garden",
    description: "Refined outdoor lounges and botanical pavilions designed in seamless harmony with nature.",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&q=80&w=800"
  }
];

export const designStyles: DesignStyle[] = [
  {
    id: "modern",
    name: "Modern",
    tagline: "Sleek & Expressive",
    description: "Striking steel coordinates, rich smoked oak, floor-to-ceiling glass paneling, and clean linear paths.",
    previewImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "luxury",
    name: "Luxury",
    tagline: "Opulent & Bespoke",
    description: "Draped in polished white Calacatta marble, imported brass trims, gold lighting, and tailoring velvets.",
    previewImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "minimalist",
    name: "Minimalist",
    tagline: "Mindful & Pure",
    description: "Prioritizing raw negative space, ambient warm light lanes, earthen plaster walls, and zero clutter overlays.",
    previewImage: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "scandinavian",
    name: "Scandinavian",
    tagline: "Warm & Nordic",
    description: "Featuring white-oiled ash timbers, chunky bouclé linens, fresh natural plants, and airy spatial layouts.",
    previewImage: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800"
  }
];

export const roomHotspots: RoomHotspot[] = [
  {
    id: "bedroom",
    name: "Master Bedroom",
    x: 20,
    y: 35,
    previewImage: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=800",
    description: "Spacious layout calibrated with king-size bedding flow, floating nightstands, and private sliding glass partitions."
  },
  {
    id: "kitchen",
    name: "Gourmet Kitchen",
    x: 75,
    y: 25,
    previewImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
    description: "Open island counter layout equipped with state-of-the-art integrated cooking elements and marble cladding."
  },
  {
    id: "bathroom",
    name: "En-Suite Bathroom",
    x: 48,
    y: 70,
    previewImage: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800",
    description: "Freestanding solid stone tub, dual-head ceiling rain shower, and concealed ambient vanity glows."
  },
  {
    id: "living-room",
    name: "Living Room Lounge",
    x: 28,
    y: 75,
    previewImage: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=80&w=800",
    description: "Double-height main reception lounge engineered with ergonomic sectional sofa modules and customized wall screens."
  },
  {
    id: "garden",
    name: "Zen Garden Patio",
    x: 85,
    y: 78,
    previewImage: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&q=80&w=800",
    description: "Exterior teak decking segment featuring recessed spotlight strips, fire pit placement, and landscape foliage."
  }
];

export const roomStyleMatrix: Record<string, Record<string, { title: string; image: string; note: string }>> = {
  bedroom: {
    modern: {
      title: "Chic Modern Master Bedroom",
      image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800",
      note: "Sleek floating platforms, dark ash paneling, and integrated remote smart lighting arrays."
    },
    luxury: {
      title: "Royal Velvet Luxury Suite",
      image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=800",
      note: "Floor-to-ceiling split-headboards, cascading crystal fixtures, brass insets, and plush wool carpeting."
    },
    minimalist: {
      title: "Zen Architectural Room",
      image: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&q=80&w=800",
      note: "Low tatami style alignments, warm hand-applied lime plaster, hidden closets, and generous negative space."
    },
    scandinavian: {
      title: "Warm Oak Nordic Sanctuary",
      image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=800",
      note: "Ultra soft bouclé textile layering, light oak wardrobes, earthy ceramic pottery, and maximum natural light."
    }
  },
  kitchen: {
    modern: {
      title: "Architectural Steel & Matte Island",
      image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800",
      note: "Minimalist handleless drawer grids, state-of-the-art metal faucets, and smoked oak panels."
    },
    luxury: {
      title: "Grand Italian Calacatta Kitchen",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
      note: "Pristine book-matched marble cascading island, brushed gold fixtures, and architectural lighting layouts."
    },
    minimalist: {
      title: "Monolithic Seamless Plaster Kitchen",
      image: "https://images.unsplash.com/photo-1522441815192-d9f04eb0615c?auto=format&fit=crop&q=80&w=800",
      note: "Perfect micro-cement overlays, flush-to-stone direct induction burners, and sliding pocket storage doors."
    },
    scandinavian: {
      title: "Birch Timber & Forest Accent Kitchen",
      image: "https://images.unsplash.com/photo-1565538810844-1e119412e866?auto=format&fit=crop&q=80&w=800",
      note: "Whitewashed natural board floors, open vertical dish racks, and warm clay-painted cabinets."
    }
  },
  bathroom: {
    modern: {
      title: "Industrial Slate Vanity Suite",
      image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800",
      note: "Brushed nickel geometric bathroom mixers, smoked glass shower panes, and natural slate floor blocks."
    },
    luxury: {
      title: "Emperor Gold & Onyx Spa",
      image: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800",
      note: "Backlit honey onyx floating slabs, polished solid gold hardware, and deep double-width soaking bath tubs."
    },
    minimalist: {
      title: "Terrazzo & Skylight Air Bath",
      image: "https://images.unsplash.com/photo-1620626011761-996317b69763?auto=format&fit=crop&q=80&w=800",
      note: "Matte white stone basins, seamless hidden drainage channels, high-clearance overhead skylight frame."
    },
    scandinavian: {
      title: "Fjord Cedar Shower & Tub",
      image: "https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&q=80&w=800",
      note: "Aromatic cedar slatted screens, comfortable linen robes, pine forest viewport, and heavy step layouts."
    }
  },
  "living-room": {
    modern: {
      title: "High-Ceiling Minimalist Concrete Lounge",
      image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800",
      note: "Tall structural columns of glass, floating linear gas fireplace stone, and dark grey modular coordinates."
    },
    luxury: {
      title: "Bespoke Silk Lounge & Art Gallery",
      image: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&q=80&w=800",
      note: "Warm premium carpet weaves, custom plaster moldings, warm brass spot armchairs, and fine oil paints."
    },
    minimalist: {
      title: "Wabi-Sabi Sandstone Courtyard Lounge",
      image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=800",
      note: "Textured chalk lime washes, low floor cushion layouts, organic woven mats, and zero excess decorative trim."
    },
    scandinavian: {
      title: "Nordis Hytte Family Fireside Space",
      image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&q=80&w=800",
      note: "Exposed dry logs storage logs, premium white fireplace bricking, soft wool blankets, and light birchwood."
    }
  },
  garden: {
    modern: {
      title: "Chic Architectural Patio",
      image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&q=80&w=800",
      note: "Clean-edge steel framing, dark composite wood planks, a luxury concrete fire table, and geometric shrubs."
    },
    luxury: {
      title: "Imperial Grand Botanical Oasis",
      image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800",
      note: "White marble columns, cascading gold-lit fountains, magnificent stone seating configurations, and luxury pool tiers."
    },
    minimalist: {
      title: "Zen Sand & Moss Garden Lounge",
      image: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=800",
      note: "Finely raked light pebbles layout, raw basalt rock markers, and sleek single-piece concrete bench fittings."
    },
    scandinavian: {
      title: "Nordis Meadow Timber Deck",
      image: "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=800",
      note: "Raw high-resistance pine boarding, cedar sauna outhouses, comfortable heavy wool throws, and native birch."
    }
  }
};

export const features: FeatureCard[] = [
  {
    id: "plan-analysis",
    title: "AI Floor Plan Analysis",
    description: "Scan blueprints instantly. Our system analyzes geometric grids, identifies load-bearing columns, and tags openings in seconds.",
    iconName: "FileSearch"
  },
  {
    id: "bedroom-designer",
    title: "Bedroom Designer",
    description: "Configure peaceful bedroom retreats with customized light controls, wardrobes, and high-fidelity furniture setups.",
    iconName: "BedDouble"
  },
  {
    id: "kitchen-designer",
    title: "Kitchen Designer",
    description: "Plan state-of-the-art culinary stations matching layout workflows with high-end appliances and modern marble aggregates.",
    iconName: "Utensils"
  },
  {
    id: "bathroom-designer",
    title: "Bathroom Designer",
    description: "Assemble modern spa-grade bathrooms featuring floating vanities, clean linear glass panels, and ambient wall lights.",
    iconName: "Bath"
  },
  {
    id: "living-room-designer",
    title: "Living Room Designer",
    description: "Style stunning double-height lounges, acoustic media units, fireplace claddings, and luxury modular sofa grids.",
    iconName: "Sofa"
  },
  {
    id: "garden-designer",
    title: "Garden Designer",
    description: "Create elegant landscaped patios, garden corridors, high-resistance wood decks, and exterior modern pergolas.",
    iconName: "Trees"
  },
  {
    id: "cost-estimation",
    title: "Cost Estimation",
    description: "Track realtime local calculations for materials, wood joinery, custom stone counters, and average regional labor values.",
    iconName: "Coins"
  },
  {
    id: "export-project",
    title: "Export Project",
    description: "Download fully indexed CAD layouts in DWG/DXF, texture palettes, and detailed architectural schematics with one click.",
    iconName: "Download"
  }
];

export const pricingPlans: PricingPlan[] = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "1 Base Active Project",
      "Standard Interior Styles",
      "Standard 1080p Image Export",
      "Standard Structural Delineation",
      "Web-Based 3D Design Previewer"
    ],
    ctaText: "Start Free",
    popular: false
  },
  {
    name: "Pro",
    price: "$49",
    period: "per month",
    features: [
      "20 Active Projects Workspace",
      "Unlocking All Interior Styles",
      "Interactive 3D Walkthrough",
      "Ultra-HD 4K Viewport Export",
      "Accurate Material & Furniture Links",
      "DWG / PDF Blueprint Imports"
    ],
    ctaText: "Go Pro",
    popular: true
  },
  {
    name: "Premium",
    price: "$149",
    period: "per month",
    features: [
      "Unlimited Creation Workspace",
      "Priority 8K AI Interior Rendering",
      "Direct Custom AI Assistant Prompts",
      "Commercial Usage & Resell Rights",
      "Custom Client Sharing URL Portals",
      "Dedicated Project Design Liaison"
    ],
    ctaText: "Deploy Enterprise",
    popular: false
  }
];
