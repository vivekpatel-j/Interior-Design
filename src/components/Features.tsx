import React from "react";
import { motion } from "motion/react";
import { features } from "../data/interiorData";
import { FileSearch, BedDouble, Utensils, Bath, Sofa, Trees, Coins, Download, Sparkles } from "lucide-react";

export default function Features() {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "FileSearch":
        return <FileSearch className="w-5 h-5 text-brand-gold" />;
      case "BedDouble":
        return <BedDouble className="w-5 h-5 text-brand-gold" />;
      case "Utensils":
        return <Utensils className="w-5 h-5 text-brand-gold" />;
      case "Bath":
        return <Bath className="w-5 h-5 text-brand-gold" />;
      case "Sofa":
        return <Sofa className="w-5 h-5 text-brand-gold" />;
      case "Trees":
        return <Trees className="w-5 h-5 text-brand-gold" />;
      case "Coins":
        return <Coins className="w-5 h-5 text-brand-gold" />;
      case "Download":
        return <Download className="w-5 h-5 text-brand-gold" />;
      default:
        return <Sparkles className="w-5 h-5 text-brand-gold" />;
    }
  };

  return (
    <section id="features" className="py-20 lg:py-28 bg-brand-bg relative overflow-hidden">
      {/* Decorative vertical lines */}
      <div className="absolute inset-y-0 left-20 w-[1px] bg-brand-gold/5 pointer-events-none" />
      <div className="absolute inset-y-0 right-20 w-[1px] bg-brand-gold/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Title */}
        <div className="max-w-3xl mx-auto mb-16 lg:mb-24 text-center">
          <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
            Intelligent Features
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2 pb-1">
            Engineered For Perfection
          </h2>
          <div className="w-24 h-0.5 bg-brand-gold/40 mx-auto mt-4" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed mt-4">
            Unleashing powerful vision transformers, WebGL rendering loops, and deep-learning style transfer architectures, tailored specifically for luxury spatial layouts.
          </p>
        </div>

        {/* 4x2 Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group bg-white border border-brand-brown/10 hover:border-brand-brown shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between p-8 rounded-2xl"
            >
              <div>
                {/* Header Icon badge */}
                <div className="w-10 h-10 bg-brand-bg border border-brand-brown/10 group-hover:bg-brand-brown group-hover:border-brand-brown flex items-center justify-center mb-6 transition-all duration-300">
                  <span className="group-hover:text-white transition-colors duration-200">
                    {getIcon(feature.iconName)}
                  </span>
                </div>

                {/* Feature Title */}
                <h3 className="font-serif text-base font-bold text-brand-heading tracking-wide mb-3 uppercase group-hover:text-brand-gold transition-colors">
                  {feature.title}
                </h3>

                {/* Feature Description */}
                <p className="text-xs text-brand-body leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Bottom tag identifier */}
              <div className="pt-6 border-t border-brand-brown/15 mt-6 flex justify-between items-center text-[9px] font-mono tracking-widest uppercase text-brand-gold">
                <span>Calibrated Node</span>
                <span className="group-hover:translate-x-1 transition-transform">✓</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
