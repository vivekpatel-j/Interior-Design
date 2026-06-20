import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { roomHotspots, roomStyleMatrix, designStyles } from "../data/interiorData";
import { Compass, Sparkles, Map, Info, Maximize2, Layers } from "lucide-react";

export default function InteractiveHousePreview() {
  const [selectedRoomId, setSelectedRoomId] = useState<string>("bedroom");
  const [selectedStyleId, setSelectedStyleId] = useState<string>("luxury");
  const [showWalkthroughAlert, setShowWalkthroughAlert] = useState(false);

  // Find active room info & active rendering
  const activeHotspot = roomHotspots.find((r) => r.id === selectedRoomId) || roomHotspots[0];
  const activeStyleInfo = designStyles.find((s) => s.id === selectedStyleId) || designStyles[0];
  const activeRender = roomStyleMatrix[selectedRoomId]?.[selectedStyleId] || {
    title: "Luxury Render",
    image: activeHotspot.previewImage,
    note: "High-fidelity AI generated 3D interior coordinate visualization."
  };

  return (
    <section id="interactive-preview" className="py-20 lg:py-28 bg-brand-bg relative overflow-hidden border-t border-brand-gold/15">
      {/* Structural grids */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-brand-gold/5 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
            Virtual Walkthrough Workshop
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2">
            See Every Room Before Construction
          </h2>
          <div className="w-16 h-0.5 bg-brand-gold/40 mx-auto mt-4" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed mt-4">
            Click on any gold hotspot on the custom architectural floor plan to immediately view the high-resolution 3D internal renders. Switch between materials schemas in real-time.
          </p>
        </div>

        {/* Dynamic Split Layout: Left is Floor Plan, Right is active 3D interior render */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* LEFT: Floor Plan Blueprint Viewport (7 Column Span) */}
          <div className="lg:col-span-6 xl:col-span-5 bg-white border border-brand-brown/15 p-6 sm:p-8 shadow-sm flex flex-col justify-between relative min-h-[420px] rounded-3xl overflow-hidden">
            {/* Header overlay */}
            <div className="flex items-center justify-between border-b border-brand-brown/10 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Map className="w-4 h-4 text-brand-gold" />
                <span className="font-mono text-xs tracking-widest text-brand-heading uppercase font-semibold">
                  House Plan Blueprint
                </span>
              </div>
              <span className="text-[9px] font-mono tracking-widest text-[#246b43] bg-emerald-500/10 border border-emerald-500/15 px-2.5 py-0.5 uppercase font-bold">
                Scale: 1:50
              </span>
            </div>

            {/* Simulated Vector Floor Plan Canvas with custom hotspots */}
            <div className="relative flex-grow bg-[#FAFAF8] border border-brand-brown/10 overflow-hidden flex items-center justify-center p-4 min-h-[300px] rounded-2xl">
              {/* Sleek SVG blueprint grid layout for professional feel */}
              <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 300 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Thin structural grid squares */}
                <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#B08A57" strokeWidth="0.15" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#grid)" />
                
                {/* Blueprint Architectural Outlines */}
                {/* Outer walls */}
                <rect x="20" y="20" width="260" height="200" stroke="#4A3826" strokeWidth="1.5" strokeDasharray="1 1" />
                <rect x="18" y="18" width="264" height="204" stroke="#4A3826" strokeWidth="0.5" />
                
                {/* Internal partitions */}
                {/* Left/Right core partition */}
                <line x1="150" y1="20" x2="150" y2="220" stroke="#4A3826" strokeWidth="1.2" />
                
                {/* Master Bedroom Partition Top Left */}
                <line x1="20" y1="100" x2="150" y2="100" stroke="#4A3826" strokeWidth="1" />
                {/* En Suite Bath Bottom Middle partition */}
                <line x1="100" y1="100" x2="100" y2="220" stroke="#4A3826" strokeWidth="1" />
                {/* Kitchen Partition Top Right */}
                <line x1="150" y1="90" x2="280" y2="90" stroke="#4A3826" strokeWidth="1" strokeDasharray="4 2" />
                
                {/* Doors representations, windows */}
                <path d="M 100,105 A 20,20 0 0,1 120,125" fill="none" stroke="#B08A57" strokeWidth="1" />
                <line x1="100" y1="105" x2="100" y2="125" stroke="#B08A57" strokeWidth="0.7" />
                
                <path d="M 150,55 A 15,15 0 0,0 135,70" fill="none" stroke="#B08A57" strokeWidth="1" />
                
                {/* Labels elements */}
                <text x="45" y="45" fill="#6B5D4D" fontSize="7" fontFamily="monospace" letterSpacing="1" opacity="0.6">BEDROOM</text>
                <text x="200" y="45" fill="#6B5D4D" fontSize="7" fontFamily="monospace" letterSpacing="1" opacity="0.6">KITCHEN</text>
                <text x="205" y="150" fill="#6B5D4D" fontSize="7" fontFamily="monospace" letterSpacing="1" opacity="0.6">LIVING ROOM</text>
                <text x="110" y="175" fill="#6B5D4D" fontSize="7" fontFamily="monospace" letterSpacing="1" opacity="0.6">BATH</text>
                <text x="205" y="210" fill="#6B5D4D" fontSize="7" fontFamily="monospace" letterSpacing="1" opacity="0.6">GARDEN PATIO</text>
              </svg>

              {/* Glowing Interactive Hotspots */}
              {roomHotspots.map((hotspot) => {
                const isSelected = selectedRoomId === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    onClick={() => setSelectedRoomId(hotspot.id)}
                    className="absolute z-10 transition-transform duration-300 transform active:scale-90"
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                  >
                    {/* Ring Pulse Effect */}
                    <span className="absolute -inset-4 flex items-center justify-center">
                      <span className={`animate-ping absolute inline-flex h-8 w-8 rounded-full opacity-40 ${
                        isSelected ? "bg-brand-brown" : "bg-brand-gold/50"
                      }`} />
                    </span>

                    {/* True Spot Button Anchor */}
                    <div className={`relative px-3 py-1 border shadow-sm font-mono text-[9px] font-bold tracking-wider flex items-center gap-1.5 transition-all duration-300 ${
                      isSelected
                        ? "bg-brand-brown border-brand-brown text-white font-extrabold scale-105"
                        : "bg-white hover:bg-brand-brown hover:text-white border-brand-brown/20 text-brand-heading"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? "bg-brand-gold animate-bounce" : "bg-brand-gold"
                      }`} />
                      {hotspot.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick blueprint description */}
            <div className="mt-4 pt-4 border-t border-brand-brown/10 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-serif text-xs font-bold text-brand-heading leading-tight uppercase">
                  Currently Inspected: {activeHotspot.name}
                </p>
                <p className="text-[11px] text-brand-body leading-normal mt-1">
                  {activeHotspot.description}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Real-time 3D Render Viewport (6 Column Span) */}
          <div className="lg:col-span-6 xl:col-span-7 bg-white border border-brand-brown/15 p-6 sm:p-8 shadow-md flex flex-col justify-between rounded-3xl overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-brown/10 pb-4 mb-6">
              {/* Active Room Title */}
              <div>
                <span className="font-mono text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                  High-fidelity viewport simulation
                </span>
                <h3 className="font-serif text-lg font-bold text-brand-heading uppercase tracking-wide">
                  {activeRender.title}
                </h3>
              </div>

              {/* Dynamic Interactive Mini-Style Toggles */}
              <div className="flex flex-wrap items-center gap-1 bg-brand-bg p-1 border border-brand-brown/10">
                {designStyles.map((style) => {
                  const isSelected = selectedStyleId === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyleId(style.id)}
                      className={`px-3 py-1 text-[10px] font-mono tracking-wider font-semibold transition-all duration-200 uppercase ${
                        isSelected
                          ? "bg-brand-brown text-white"
                          : "text-brand-body hover:text-brand-heading hover:bg-brand-brown/5"
                      }`}
                    >
                      {style.name.split(" ")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Big Active Render Display Container */}
            <div className="relative overflow-hidden aspect-video border border-brand-brown/10 bg-brand-brown/5 group rounded-2xl">
              <AnimatePresence mode="wait">
                <motion.img
                  key={`${selectedRoomId}-${selectedStyleId}`}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4 }}
                  src={activeRender.image}
                  alt={activeRender.title}
                  className="w-full h-full object-cover select-none"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>

              {/* Architectural Framing Overlays */}
              <div className="absolute inset-x-4 top-4 flex justify-between items-center pointer-events-none">
                <span className="px-2.5 py-1 bg-black/60 backdrop-blur-sm border border-brand-brown/20 text-brand-gold text-[8px] font-mono uppercase tracking-widest">
                  Style: {activeStyleInfo.name}
                </span>
                <span className="px-2.5 py-1 bg-black/60 backdrop-blur-sm border border-brand-brown/20 text-white text-[8px] font-mono tracking-widest">
                  Resolution: Ultra-HD 4K
                </span>
              </div>

              {/* Click to launch walkthrough triggers */}
              <div className="absolute inset-x-4 bottom-4 flex justify-between items-end pointer-events-none">
                <div className="max-w-[70%] p-2.5 bg-brand-brown/90 backdrop-blur-sm border border-brand-gold/10 text-white">
                  <p className="font-serif text-[10px] font-bold text-brand-gold uppercase tracking-wider">
                    Architectural Note
                  </p>
                  <p className="text-[9px] text-brand-bg/80 leading-normal mt-0.5">
                    {activeRender.note}
                  </p>
                </div>
                <button
                  onClick={() => setShowWalkthroughAlert(true)}
                  className="pointer-events-auto p-2.5 bg-brand-brown hover:bg-brand-gold text-white hover:text-brand-brown border border-brand-gold/10 shadow-md transition-all duration-300 transform hover:scale-105 active:scale-95"
                  title="Expand 3D Walkthrough Portal"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Custom Interactive Sandbox Controller details */}
            <div className="mt-6 p-4 bg-brand-bg border border-brand-brown/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rotate-45 bg-brand-brown flex items-center justify-center text-white shrink-0">
                  <Compass className="-rotate-45 w-4 h-4 text-brand-gold" />
                </div>
                <div>
                  <p className="font-serif text-[13px] font-bold text-brand-heading uppercase tracking-wide">
                    Explore with Real AI Models
                  </p>
                  <p className="text-[11px] text-brand-body leading-tight mt-0.5">
                    Click "Start Designing" above to upload your custom plans and generate beautiful bespoke spaces.
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-brand-gold">
                Calibrated Render
              </span>
            </div>

          </div>

        </div>
      </div>

      {/* Mini Interactive Portal Simulation alert */}
      <AnimatePresence>
        {showWalkthroughAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowWalkthroughAlert(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-brand-brown border border-brand-gold text-brand-bg shadow-2xl relative overflow-hidden"
            >
              {/* Close button */}
              <button
                onClick={() => setShowWalkthroughAlert(false)}
                className="absolute top-4 right-4 z-10 p-2 text-brand-bg/60 hover:text-white hover:bg-white/10 border border-brand-bg/25 text-sm"
              >
                ✕
              </button>

              <div className="p-8 sm:p-12 text-center flex flex-col items-center max-w-2xl mx-auto">
                <Compass className="w-16 h-16 text-brand-gold mb-6" />
                <h3 className="font-serif text-2xl font-normal tracking-tight text-white mb-4 uppercase">
                  Entering Interactive WebGL Walkthrough
                </h3>
                <div className="w-16 h-0.5 bg-brand-gold mb-6" />
                <p className="text-sm text-brand-bg/80 leading-relaxed mb-8 font-mono uppercase tracking-wide text-xs">
                  Calculating ambient lighting occlusions, camera rotation metrics, and precise furniture vectors...
                </p>

                {/* Simulated Rendering Screen */}
                <div className="w-full relative aspect-video border border-brand-gold/30 overflow-hidden mb-8 bg-black">
                  <img
                    src={activeRender.image}
                    alt={activeRender.title}
                    className="w-full h-full object-cover opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-brand-brown/40 flex flex-col justify-center items-center">
                    <span className="px-3 py-1.5 bg-brand-brown border border-brand-gold text-brand-gold font-mono text-[11px] animate-pulse uppercase tracking-widest font-extrabold shadow-md mb-2">
                      Initializing WebGL Sandbox
                    </span>
                    <span className="text-[10px] font-mono text-white/50 tracking-wider uppercase">
                      Estimated generation time • 3-5 seconds
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowWalkthroughAlert(false)}
                    className="px-6 py-2.5 bg-brand-gold hover:bg-white text-brand-brown font-semibold text-xs tracking-widest uppercase transition-colors"
                  >
                    Close Inspection
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
