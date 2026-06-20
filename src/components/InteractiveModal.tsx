import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Upload, FileCode, CheckCircle, Sliders, Info, Eye, ClipboardList, ShieldCheck, HelpCircle, Compass, Armchair, Download } from "lucide-react";
import { roomStyleMatrix, designStyles } from "../data/interiorData";

interface InteractiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFile: File | null;
}

export default function InteractiveModal({ isOpen, onClose, initialFile }: InteractiveModalProps) {
  const [file, setFile] = useState<File | null>(initialFile);
  const [selectedRoom, setSelectedRoom] = useState<string>("bedroom");
  const [selectedStyle, setSelectedStyle] = useState<string>("luxury");
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [usePreloadedPlan, setUsePreloadedPlan] = useState<string | null>(null);

  // Sync initial file if passed from hero
  useEffect(() => {
    if (initialFile) {
      setFile(initialFile);
      triggerScanPipeline();
    }
  }, [initialFile]);

  const triggerScanPipeline = () => {
    setIsScanning(true);
    setScanProgress(0);
    setShowResult(false);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      interval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            setShowResult(true);
            return 100;
          }
          return prev + 5;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
      setUsePreloadedPlan(null);
      triggerScanPipeline();
    }
  };

  const selectSamplePlan = (planName: string) => {
    setUsePreloadedPlan(planName);
    setFile(null);
    triggerScanPipeline();
  };

  const activeRender = roomStyleMatrix[selectedRoom]?.[selectedStyle] || {
    title: "Luxury Suite",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=800",
    note: "Modern architectural design rendering module."
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 lg:p-8"
        >
          {/* Main Workstation Modal */}
          <motion.div
            initial={{ scale: 0.95, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 30 }}
            className="bg-brand-bg border border-brand-brown/25 w-full max-w-6xl overflow-hidden shadow-2xl text-brand-heading rounded-3xl"
          >
            {/* Header section with branding & close action */}
            <div className="bg-white px-6 py-5 border-b border-brand-brown/15 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rotate-45 bg-brand-brown flex items-center justify-center text-white shrink-0">
                  <Armchair className="-rotate-45 w-4 h-4 text-brand-gold" />
                </div>
                <div className="ml-1">
                  <h3 className="font-serif text-base font-bold uppercase tracking-wide">Interactive Design Studio</h3>
                  <p className="text-[9px] font-mono tracking-widest text-brand-gold uppercase -mt-0.5">
                    AI Blueprint Rendering Terminal
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="px-4 py-2 border border-brand-brown/15 text-brand-heading hover:bg-brand-brown hover:text-white transition-all text-xs font-bold uppercase tracking-widest"
              >
                ✕ Close Workspace
              </button>
            </div>

            {/* Split Screen layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch min-h-[480px]">
              
              {/* LEFT COLUMN: Floor plan Upload & Core Controls (5 Column Span) */}
              <div className="lg:col-span-5 p-6 sm:p-8 bg-white/60 border-r border-brand-brown/15 flex flex-col justify-between">
                
                {/* Section Title */}
                <div>
                  <span className="font-mono text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                    Input Parameters
                  </span>
                  <h4 className="font-serif text-base font-normal text-brand-heading mb-4 mt-1 uppercase tracking-wider">
                    Upload & Segment Rooms
                  </h4>

                  {/* Floor Plan Dropper & Blueprint selection */}
                  {!file && !usePreloadedPlan ? (
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleFileDrop}
                      className="border border-dashed border-brand-brown/30 p-8 text-center bg-white hover:bg-brand-bg transition-all duration-300 flex flex-col items-center justify-center cursor-pointer relative group min-h-[220px] rounded-2xl"
                      onClick={() => document.getElementById("studio-file-picker")?.click()}
                    >
                      <input
                        type="file"
                        id="studio-file-picker"
                        className="hidden"
                        accept=".jpg,.gif,.png,.pdf"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setFile(e.target.files[0]);
                            triggerScanPipeline();
                          }
                        }}
                      />
                      <div className="p-2.5 bg-brand-bg border border-brand-brown/10 mb-3 group-hover:scale-105 duration-200">
                        <Upload className="w-4 h-4 text-brand-gold" />
                      </div>
                      <p className="font-serif text-xs font-bold uppercase tracking-wide text-brand-heading">
                        Drop House Blueprint here
                      </p>
                      <p className="text-[10px] uppercase font-mono tracking-wider text-brand-body mt-1.5 max-w-[200px]">
                        JPG, PNG images or PDF architectural views.
                      </p>
                    </div>
                  ) : (
                    /* Display uploaded plan details with option to Reset */
                    <div className="bg-white border border-brand-brown/15 p-4 flex items-center justify-between shadow-sm mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 py-3 bg-brand-brown/10 text-brand-gold border border-brand-brown/10">
                          <FileCode className="w-6 h-6" />
                        </div>
                        <div className="truncate max-w-[180px]">
                          <p className="font-serif text-xs font-bold text-brand-heading truncate uppercase tracking-tight">
                            {file ? file.name : usePreloadedPlan}
                          </p>
                          <p className="text-[9px] text-brand-body font-mono uppercase tracking-wider">
                            {file ? `${(file.size / 1024).toFixed(1)} KB` : "Asset Preloaded"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setFile(null);
                          setUsePreloadedPlan(null);
                          setShowResult(false);
                          setScanProgress(0);
                        }}
                        className="text-[10px] text-brand-gold font-mono hover:underline uppercase font-bold tracking-widest"
                      >
                        Reset File
                      </button>
                    </div>
                  )}

                  {/* Sample selection options */}
                  {!file && !usePreloadedPlan && (
                    <div className="mt-4">
                      <p className="text-[10px] font-mono tracking-widest text-brand-body uppercase mb-2">
                        Or explore with sample plans:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => selectSamplePlan("Sleek_Appartement.png")}
                          className="px-2 py-2 bg-white border border-brand-brown/15 text-brand-heading hover:bg-brand-brown hover:text-white text-[10px] font-mono font-bold transition-all truncate uppercase tracking-widest"
                        >
                          Flat No.4
                        </button>
                        <button
                          onClick={() => selectSamplePlan("Double_Vue_Villa.pdf")}
                          className="px-2 py-2 bg-white border border-brand-brown/15 text-brand-heading hover:bg-brand-brown hover:text-white text-[10px] font-mono font-bold transition-all truncate uppercase tracking-widest"
                        >
                          Vista Suite
                        </button>
                        <button
                          onClick={() => selectSamplePlan("Contemporary_Duplex.dwg")}
                          className="px-2 py-2 bg-white border border-brand-brown/15 text-brand-heading hover:bg-brand-brown hover:text-white text-[10px] font-mono font-bold transition-all truncate uppercase tracking-widest"
                        >
                          Duplex-C
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Segmented room filter list */}
                  {(file || usePreloadedPlan) && (
                    <div className="mt-6">
                      <label className="text-[10px] font-mono font-semibold tracking-widest text-brand-gold uppercase block mb-3">
                        Select Target Room Space:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "bedroom", label: "Master Bedroom" },
                          { id: "kitchen", label: "Gourmet Kitchen" },
                          { id: "bathroom", label: "Suite Bathroom" },
                          { id: "living-room", label: "Family Lounge" },
                          { id: "garden", label: "Zen Patio Garden" }
                        ].map((rm) => (
                          <button
                            key={rm.id}
                            onClick={() => {
                              setSelectedRoom(rm.id);
                              triggerScanPipeline();
                            }}
                            className={`px-3 py-2.5 text-xs font-semibold text-left transition-all uppercase tracking-wider rounded-xl ${
                              selectedRoom === rm.id
                                ? "bg-brand-brown text-white border-brand-brown"
                                : "bg-white border border-brand-brown/10 text-brand-heading hover:bg-brand-bg"
                            } ${rm.id === "garden" ? "col-span-2" : ""}`}
                          >
                            {rm.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Custom Style filters */}
                  {(file || usePreloadedPlan) && (
                    <div className="mt-6">
                      <label className="text-[10px] font-mono font-semibold tracking-widest text-brand-gold uppercase block mb-3">
                        Choose Material Theme Style:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {designStyles.map((style) => (
                          <button
                            key={style.id}
                            onClick={() => setSelectedStyle(style.id)}
                            className={`px-3 py-2.5 border text-left flex flex-col justify-between transition-all uppercase rounded-xl ${
                              selectedStyle === style.id
                                ? "bg-brand-brown text-white border-brand-brown"
                                : "bg-white border border-brand-brown/10 text-brand-heading hover:bg-brand-bg"
                            }`}
                          >
                            <span className="text-xs font-bold leading-tight tracking-tight">{style.name}</span>
                            <span className={`text-[8px] font-mono mt-1 ${selectedStyle === style.id ? "text-brand-gold" : "text-brand-body"}`}>
                              {style.tagline}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Secure certificate footer */}
                <div className="mt-8 pt-4 border-t border-brand-brown/10 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <span className="text-[9px] font-mono tracking-widest text-brand-body uppercase leading-none">
                    Certified AI Spatial Analysis Secure
                  </span>
                </div>
              </div>

              {/* RIGHT COLUMN: Simulator Active Viewport (7 Column Span) */}
              <div className="lg:col-span-7 p-6 sm:p-8 bg-white flex flex-col justify-between">
                
                {/* Header title */}
                <div className="flex items-center justify-between border-b border-brand-brown/10 pb-4 mb-4">
                  <span className="font-mono text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                    Active Render Engine
                  </span>
                  <span className="text-[9px] font-mono tracking-widest text-brand-body uppercase">
                    WebGL Render Frame
                  </span>
                </div>

                {/* Scenario switcher based on active states */}
                <div className="relative flex-grow bg-brand-bg border border-brand-brown/10 overflow-hidden flex items-center justify-center p-4 min-h-[300px] rounded-2xl">
                  
                  {/* Option 1: No file selected - instructions */}
                  {!file && !usePreloadedPlan && (
                    <div className="text-center max-w-sm">
                      <Compass className="w-10 h-10 text-brand-gold animate-bounce mx-auto mb-4" />
                      <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-brand-heading mb-1">
                        Awaiting Architecture Plan
                      </h4>
                      <p className="text-xs text-brand-body leading-relaxed uppercase font-mono tracking-wide text-[11px]">
                        Please upload or drop any floor plan layout view, or click on a sample design above to initialize our real-time rendering cluster.
                      </p>
                    </div>
                  )}

                  {/* Option 2: Active Scanning/Analyzing Simulation state */}
                  {isScanning && (
                    <div className="text-center w-full max-w-md p-6">
                      <div className="relative w-20 h-20 mx-auto mb-6">
                        {/* Circular Scanning Rings */}
                        <div className="absolute inset-0 border-2 border-dashed border-brand-gold/30 animate-spin" />
                        <div className="absolute inset-2 border-2 border-brand-brown/40 animate-pulse" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Eye className="w-6 h-6 text-brand-gold animate-pulse" />
                        </div>
                      </div>
                      
                      <h4 className="font-serif text-sm font-bold text-brand-heading mb-1 uppercase tracking-widest">
                        Tracing Wall Grids & Contexts
                      </h4>
                      <p className="text-[10px] text-brand-body mb-4 font-mono uppercase tracking-wider">
                        Progress: {scanProgress}% • Analyzing vectors
                      </p>

                      {/* Loading status bar */}
                      <div className="w-full h-1 bg-brand-brown/10 overflow-hidden">
                        <div
                          className="h-full bg-brand-brown transition-all duration-100"
                          style={{ width: `${scanProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Option 3: Renders Complete showing target interior */}
                  {showResult && !isScanning && (
                    <div className="absolute inset-0 flex flex-col justify-between">
                      {/* Immersive Room preview */}
                      <div className="relative w-full h-full">
                        <img
                          src={activeRender.image}
                          alt={activeRender.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-brown/75 via-transparent to-transparent pointer-events-none" />

                        {/* Top banner tag */}
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm border border-brand-brown/20 text-brand-gold text-[8px] font-mono uppercase tracking-widest px-2.5 py-1 flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-brand-gold" />
                          Generative Style: {selectedStyle.toUpperCase()}
                        </div>

                        {/* Room label */}
                        <div className="absolute bottom-3 left-3 text-white max-w-[80%]">
                          <h5 className="font-serif text-sm font-bold uppercase tracking-wider">
                            {activeRender.title}
                          </h5>
                          <p className="text-[10px] text-brand-bg/85 leading-normal mt-0.5 uppercase font-mono tracking-wider text-[9px]">
                            {activeRender.note}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom workspace tools */}
                {showResult && !isScanning && (
                  <div className="mt-4 pt-4 border-t border-brand-brown/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5 text-xs text-brand-body">
                      <span className="w-1.5 h-1.5 bg-emerald-500" />
                      <span className="font-mono uppercase tracking-widest font-semibold text-[10px] text-brand-gold">
                        3D Coordinates Stable
                      </span>
                    </div>

                    <button
                      onClick={() => alert("Simulated Download: Model coordinates files successfully packed into DWG format!")}
                      className="w-full sm:w-auto px-4 py-2 bg-brand-brown text-white hover:bg-brand-gold hover:text-brand-brown text-xs font-semibold tracking-widest uppercase transition-colors flex items-center justify-center gap-1.5 border border-brand-gold/15"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export DXF/DWG Model</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
