import React from "react";
import { motion } from "motion/react";
import { steps } from "../data/interiorData";
import { Upload, Eye, Sliders, Compass, ArrowRight, Sparkles, Layout } from "lucide-react";

export default function HowItWorks() {
  const getIcon = (num: string) => {
    switch (num) {
      case "01":
        return <Upload className="w-5 h-5 text-brand-gold" />;
      case "02":
        return <Sparkles className="w-5 h-5 text-brand-gold" />;
      case "03":
        return <Layout className="w-5 h-5 text-brand-gold" />;
      case "04":
        return <Compass className="w-5 h-5 text-brand-gold" />;
      default:
        return null;
    }
  };

  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-brand-bg relative overflow-hidden">
      {/* Accent backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-brand-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Title Block */}
        <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24">
          <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
            Flawless Orchestration
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2 pb-1">
            How It Works
          </h2>
          <div className="w-24 h-0.5 bg-brand-gold/40 mx-auto mt-4" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed mt-4">
            Upload your blueprint layout. Our advanced AI system analyzes geometries, calculates light sources, and projects multi-layered furniture structures instantly.
          </p>
        </div>

        {/* Step Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 relative">
          {steps.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: idx * 0.12 }}
              className="group relative bg-white/70 backdrop-blur-md hover:bg-white border border-brand-brown/10 p-8 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center text-center transform hover:-translate-y-1 rounded-2xl"
            >
              {/* Step Accent Number */}
              <div className="absolute -top-3.5 bg-brand-brown text-white px-3.5 py-1 font-mono text-[9px] tracking-widest uppercase font-bold">
                Step {step.number}
              </div>

              {/* Icon Container */}
              <div className="w-12 h-12 bg-white border border-brand-brown/10 flex items-center justify-center mb-6 group-hover:bg-brand-brown group-hover:border-brand-brown transition-all duration-300">
                <span className="group-hover:text-white transition-colors duration-200">
                  {getIcon(step.number)}
                </span>
              </div>

              {/* Step Title Header */}
              <h3 className="font-serif text-base font-bold text-brand-heading mb-3 tracking-wide uppercase">
                {step.title}
              </h3>

              {/* Step Description */}
              <p className="text-xs sm:text-sm text-brand-body leading-relaxed">
                {step.description}
              </p>

              {/* Small arrow indicator on hover */}
              {idx < 3 && (
                <div className="hidden lg:block absolute top-1/2 -right-5 translate-x-2 text-brand-gold/40 group-hover:text-brand-brown transition-colors duration-200 z-10 pointer-events-none">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
