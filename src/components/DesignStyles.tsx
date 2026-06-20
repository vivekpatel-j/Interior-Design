import React from "react";
import { motion } from "motion/react";
import { designStyles } from "../data/interiorData";
import { Check } from "lucide-react";

interface DesignStylesProps {
  selectedStyle: string;
  onStyleSelect: (styleId: string) => void;
}

export default function DesignStyles({ selectedStyle, onStyleSelect }: DesignStylesProps) {
  return (
    <section id="design-styles" className="py-20 lg:py-28 bg-brand-bg relative">
      <div className="absolute inset-0 bg-[radial-gradient(#4a3826_1px,transparent_1px)] [background-size:32px_32px] opacity-5 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-16 lg:mb-20">
          <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
            Curated Atmospheres
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2">
            Design Styles
          </h2>
          <div className="w-16 h-0.5 bg-brand-gold/40 mx-auto mt-4" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed mt-4">
            Toggle between our core architectural themes to witness how materials, furniture styles, and shadow depths adjust automatically.
          </p>
        </div>

        {/* 4 Luxury Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {designStyles.map((style, idx) => {
            const isSelected = selectedStyle === style.id;
            return (
              <motion.div
                key={style.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                onClick={() => onStyleSelect(style.id)}
                className={`group cursor-pointer relative bg-white border transition-all duration-500 flex flex-col justify-between rounded-3xl overflow-hidden ${
                  isSelected
                    ? "border-brand-brown ring-1 ring-brand-brown shadow-md -translate-y-1.5"
                    : "border-brand-brown/10 hover:border-brand-brown hover:shadow-sm hover:-translate-y-0.5"
                }`}
              >
                {/* Image preview with smooth scaling */}
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={style.previewImage}
                    alt={style.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-brown/70 via-brand-brown/20 to-transparent pointer-events-none" />
                  
                  {/* Select status marker */}
                  <div className="absolute top-3 right-3 flex items-center justify-center">
                    <span className={`w-7 h-7 border flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? "bg-brand-brown text-white border-brand-brown"
                        : "bg-black/30 border-white/20 text-white/50 group-hover:border-white/50"
                    }`}>
                      <Check className={`w-3.5 h-3.5 transition-transform duration-300 ${
                        isSelected ? "scale-100" : "scale-0 group-hover:scale-100"
                      }`} />
                    </span>
                  </div>

                  {/* Corner indicator tag */}
                  <span className="absolute bottom-3 left-3 bg-brand-brown text-white font-mono text-[8px] font-bold uppercase tracking-widest px-2 py-0.5">
                    {style.tagline}
                  </span>
                </div>

                {/* Card copy */}
                <div className="p-6 flex-grow flex flex-col justify-between bg-white">
                  <div>
                    <h3 className="font-serif text-base font-bold text-brand-heading mb-2 uppercase tracking-wide">
                      {style.name}
                    </h3>
                    <p className="text-xs text-brand-body leading-relaxed mb-4">
                      {style.description}
                    </p>
                  </div>

                  {/* Interactive status bar */}
                  <div className="pt-4 border-t border-brand-brown/10 flex items-center justify-between text-[10px] font-mono tracking-widest uppercase">
                    <span className={isSelected ? "text-brand-gold font-bold" : "text-brand-body"}>
                      {isSelected ? "Selected" : "Select Style"}
                    </span>
                    <span className="text-brand-gold font-bold">Calibrated</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
