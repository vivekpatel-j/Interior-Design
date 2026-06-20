import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, Play, Sparkles, CheckCircle, Eye, BedDouble, Bath, UtilityPole, Check, File } from "lucide-react";

interface HeroProps {
  onStartDesigning: () => void;
  onFileSelect: (file: File) => void;
}

export default function Hero({ onStartDesigning, onFileSelect }: HeroProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <section className="relative overflow-hidden py-16 lg:py-24 bg-brand-bg px-4 sm:px-6 lg:px-8">
      {/* Decorative luxury grids */}
      <div className="absolute inset-0 bg-[radial-gradient(#B08A57_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />
      <div className="absolute top-20 right-10 w-96 h-96 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-brand-brown/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Side Content */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-brown/5 border border-brand-gold/20 rounded-full w-fit mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-brand-gold animate-ping" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-gold">
              AI Interior Design Platform
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-tight text-brand-heading tracking-tight mb-6"
          >
            Design Your <br />
            <span className="font-serif italic text-brand-gold font-semibold">Dream Home</span> <br />
            Before It's Built
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-brand-body leading-relaxed max-w-xl mb-10"
          >
            Upload your floor plan and explore stunning room designs, furniture layouts,
            and realistic 3D walkthroughs. Powered by high-fidelity spatial generation engines.
          </motion.p>

          {/* Interactive Button CTA and Demo trigger */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10"
          >
            <button
              onClick={onStartDesigning}
              className="flex items-center justify-center gap-2.5 px-8 py-4 bg-brand-brown hover:bg-brand-gold text-white text-xs font-bold uppercase tracking-widest transition-colors duration-300 transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-brand-gold" />
              <span>Start Designing</span>
            </button>

            <button
              onClick={() => setShowDemoVideo(true)}
              className="flex items-center justify-center gap-2.5 px-8 py-4 border border-brand-brown hover:bg-brand-brown hover:text-white text-brand-brown text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Watch Demo</span>
            </button>
          </motion.div>

          {/* Blueprint Drag & Drop Zone */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`cursor-pointer group flex flex-col items-center justify-center p-6 border border-brand-brown/15 bg-white/40 transition-all duration-300 ${
              isDragging
                ? "border-brand-gold bg-brand-gold/10 scale-[1.01]"
                : "hover:border-brand-brown hover:bg-white/80"
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.pdf,.dwg"
              className="hidden"
            />
            <div className="p-2.5 bg-brand-bg border border-brand-brown/10 mb-3 group-hover:scale-105 transition-transform">
              <Upload className="w-4 h-4 text-brand-gold" />
            </div>
            <p className="font-serif text-sm font-bold text-brand-heading uppercase tracking-wide">
              Quick Upload House Plan
            </p>
            <p className="text-[11px] text-brand-body text-center mt-1 font-mono uppercase tracking-wider">
              JPG, PDF, or DWG • Drag & drop or browse
            </p>
          </motion.div>
        </div>

        {/* Right Side Content - Hero Image Render & Floating Cards */}
        <div className="lg:col-span-6 relative flex justify-center items-center">
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 50 }}
            className="relative overflow-hidden luxury-shadow border border-brand-brown/10 max-w-full w-[480px] lg:w-[540px] aspect-[4/5]"
          >
            <img
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1000"
              alt="Luxury Contemporary Room"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Ambient luxury lighting gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-brown/30 via-transparent to-transparent pointer-events-none" />
            
            {/* Interactive watermark / decorative metric line */}
            <div className="absolute top-4 left-4 p-2.5 bg-brand-brown/90 backdrop-blur-sm border border-brand-gold/20 text-white flex items-center gap-1.5 font-mono text-[9px] tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active Render Viewport
            </div>
          </motion.div>

          {/* Floating Metric Badges in Hero */}
          {/* Badge 1: Bedrooms */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="absolute top-1/4 -left-6 sm:-left-8 bg-white/90 backdrop-blur-md hover:bg-white p-3.5 border border-brand-brown/10 shadow-md flex items-center gap-3 active:scale-95 duration-200"
          >
            <div className="p-2 bg-brand-bg border border-brand-brown/10">
              <BedDouble className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <p className="font-serif text-sm font-bold text-brand-heading uppercase tracking-wide">3 Bedrooms</p>
              <p className="text-[10px] text-brand-body font-mono uppercase tracking-wider">Suites Configured</p>
            </div>
          </motion.div>

          {/* Badge 2: Bathrooms */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="absolute bottom-1/4 -right-4 bg-white/90 backdrop-blur-md hover:bg-white p-3.5 border border-brand-brown/10 shadow-md flex items-center gap-3 active:scale-95 duration-200"
          >
            <div className="p-2 bg-brand-bg border border-brand-brown/10">
              <Bath className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <p className="font-serif text-sm font-bold text-brand-heading uppercase tracking-wide">2 Bathrooms</p>
              <p className="text-[10px] text-brand-body font-mono uppercase tracking-wider">Spa Elements</p>
            </div>
          </motion.div>

          {/* Badge 3: Kitchens */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="absolute bottom-12 -left-4 bg-white/90 backdrop-blur-md hover:bg-white p-3.5 border border-brand-brown/10 shadow-md flex items-center gap-3 active:scale-95 duration-200"
          >
            <div className="p-2 bg-brand-bg border border-brand-brown/10">
              <Sparkles className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <p className="font-serif text-sm font-bold text-brand-heading uppercase tracking-wide">1 Kitchen</p>
              <p className="text-[10px] text-brand-body font-mono uppercase tracking-wider">Gourmet Layout</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Demo Video Modal overlay */}
      <AnimatePresence>
        {showDemoVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDemoVideo(false)}
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-brand-bg border border-brand-gold/30 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
            >
              <div className="p-4 border-b border-brand-gold/15 flex justify-between items-center bg-brand-card">
                <span className="font-serif text-base font-bold text-brand-heading">Atelier.ai Demo</span>
                <button
                  onClick={() => setShowDemoVideo(false)}
                  className="p-1 px-2.5 rounded-md hover:bg-brand-bg text-brand-body hover:text-brand-heading text-sm font-bold border border-brand-gold/20"
                >
                  ✕
                </button>
              </div>
              <div className="p-2 bg-black aspect-video relative flex items-center justify-center text-white">
                <video
                  className="w-full h-full"
                  src="https://assets.mixkit.co/videos/preview/mixkit-modern-interior-architecture-tour-44331-large.mp4"
                  autoPlay
                  controls
                  loop
                  muted
                />
              </div>
              <div className="p-4 bg-brand-card border-t border-brand-gold/15 text-xs text-brand-body flex justify-between">
                <span>Rendering luxury environments in 3D walkthrough coordinates</span>
                <span className="text-brand-gold font-semibold">1:34 min</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
