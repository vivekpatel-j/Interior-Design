import React from "react";
import { motion } from "motion/react";
import { roomCategories } from "../data/interiorData";
import { LayoutGrid, Sparkles } from "lucide-react";

interface WhatYouCanDesignProps {
  onSelectCategory: (id: string) => void;
}

export default function WhatYouCanDesign({ onSelectCategory }: WhatYouCanDesignProps) {
  return (
    <section id="what-you-can-design" className="py-20 lg:py-28 bg-brand-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center md:items-end justify-between mb-12 sm:mb-16">
          <div className="text-center md:text-left">
            <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
              Versatile Capabilities
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2">
              What You Can Design
            </h2>
          </div>
          <div className="w-16 h-0.5 bg-brand-gold/40 my-4 md:hidden" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed max-w-md text-center md:text-right">
            Every room has custom proportions and load parameters. Atelier's models generate layouts optimized for structural limits and cozy ergonomics.
          </p>
        </div>

        {/* Elegant Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {roomCategories.map((room, idx) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              onClick={() => onSelectCategory(room.id)}
              className="group cursor-pointer bg-white border border-brand-brown/10 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between rounded-3xl overflow-hidden"
            >
              {/* Zoom Effect Image Container */}
              <div className="relative aspect-video sm:aspect-[4/3] overflow-hidden bg-brand-brown/10">
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-brown/65 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                {/* Floating Micro Badge */}
                <span className="absolute top-4 right-4 p-2 bg-white/95 border border-brand-brown/10 text-[9px] font-mono tracking-widest text-brand-gold uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-brand-gold" />
                  AI Rendering Ready
                </span>
                
                {/* Bottom title inside image */}
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="font-serif text-lg font-bold tracking-tight transition-all group-hover:translate-x-1 duration-300 uppercase">
                    {room.name}
                  </h3>
                </div>
              </div>

              {/* Text Area */}
              <div className="p-6 bg-white flex flex-col justify-between flex-grow">
                <p className="text-sm text-brand-body leading-relaxed mb-6">
                  {room.description}
                </p>
                <div className="pt-4 border-t border-brand-brown/10 flex items-center justify-between">
                  <span className="text-[10px] font-mono tracking-widest text-brand-gold uppercase font-semibold">
                    Explore Parameters
                  </span>
                  <span className="text-[10px] text-brand-brown font-bold uppercase tracking-widest group-hover:text-brand-gold transition-colors duration-200">
                    Get Started →
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
