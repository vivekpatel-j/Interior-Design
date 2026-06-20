import React from "react";
import { motion } from "motion/react";
import { Sparkles, Armchair, ChevronRight, Check } from "lucide-react";

interface FinalCTAProps {
  onStartDesigning: () => void;
}

export default function FinalCTA({ onStartDesigning }: FinalCTAProps) {
  return (
    <section className="py-24 bg-brand-bg px-4 sm:px-6 lg:px-8 relative overflow-hidden border-t border-brand-gold/15">
      {/* Immersive luxurious deep brown geometric background card */}
      <div className="relative max-w-6xl mx-auto overflow-hidden bg-brand-brown p-8 sm:p-12 lg:p-16 border border-brand-gold/30 shadow-xl text-center">
        
        {/* Abstract lines tracing blueprint overlay inside CTA */}
        <div className="absolute inset-0 bg-[radial-gradient(#B08A57_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Badge indicator */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-gold/10 border border-brand-gold/30 mb-6">
            <Armchair className="w-3.5 h-3.5 text-brand-gold" />
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-brand-gold">
              Deploy Your Vision
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight leading-tight mb-4 uppercase">
            Ready To Design <br />
            <span className="font-serif italic font-semibold text-brand-gold">Your Dream Home?</span>
          </h2>

          {/* Subheading */}
          <p className="text-sm sm:text-base text-brand-bg/80 max-w-lg mx-auto mb-10 leading-relaxed">
            Start Your First Project Today. Upload your layout blueprint and experience instant luxury AI spatial synthesis. No credit card required to build.
          </p>

          {/* Luxury action CTA button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <button
              onClick={onStartDesigning}
              className="group relative flex items-center gap-2 px-8 py-4 bg-brand-gold text-brand-brown hover:bg-white text-xs font-bold tracking-widest uppercase transition-colors duration-300"
            >
              <Sparkles className="w-4 h-4 text-brand-brown group-hover:rotate-45 transition-transform" />
              <span>Create Project</span>
              <ChevronRight className="w-4 h-4 text-brand-brown/70 group-hover:translate-x-1 duration-200" />
            </button>
          </div>

          {/* Fine features review list */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-6 border-t border-brand-gold/20">
            <div className="flex items-center gap-1.5 text-xs text-brand-bg/75 uppercase font-mono tracking-widest">
              <Check className="w-3.5 h-3.5 text-brand-gold" />
              <span>Intuitive Blueprint Scanner</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-brand-bg/75 uppercase font-mono tracking-widest">
              <Check className="w-3.5 h-3.5 text-brand-gold" />
              <span>Full Ultra-HD Walkthroughs</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-brand-bg/75 uppercase font-mono tracking-widest">
              <Check className="w-3.5 h-3.5 text-brand-gold" />
              <span>Instant Material Rendering</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding Area */}
      <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-brand-brown/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-brand-brown rotate-45 flex items-center justify-center border border-brand-gold/20 shrink-0">
            <Armchair className="-rotate-45 w-3.5 h-3.5 text-brand-gold" />
          </div>
          <div className="ml-1">
            <span className="font-serif text-sm font-bold tracking-widest text-brand-heading uppercase">
              Atelier<span className="text-brand-gold">.ai</span>
            </span>
            <p className="text-[9px] tracking-[0.2em] text-brand-gold font-mono uppercase -mt-0.5">
              Luxury Spatial Algorithms
            </p>
          </div>
        </div>

        <p className="text-[10px] text-brand-body font-mono uppercase tracking-widest text-center md:text-right">
          © {new Date().getFullYear()} Atelier AI Inc. Designed for Ultimate Architectural Perfection.
        </p>
      </div>
    </section>
  );
}
