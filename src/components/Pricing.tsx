import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { pricingPlans } from "../data/interiorData";
import { Check, Info, ShieldCheck, HelpCircle } from "lucide-react";

export default function Pricing() {
  const [selectedPlanFeedback, setSelectedPlanFeedback] = useState<string | null>(null);

  return (
    <section id="pricing" className="py-20 lg:py-28 bg-brand-bg relative overflow-hidden border-t border-brand-gold/15">
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-brand-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto mb-16 lg:mb-20 text-center">
          <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
            Transparent Value
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading tracking-tight mt-2">
            Pricing Plans
          </h2>
          <div className="w-16 h-0.5 bg-brand-gold/40 mx-auto mt-4" />
          <p className="text-sm sm:text-base text-brand-body leading-relaxed mt-4">
            Select an engineering pipeline tailored for your workflow—from simple personal design blueprints to full collaborative client-ready commercial projects.
          </p>
        </div>

        {/* 3 Tier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {pricingPlans.map((plan, idx) => {
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                className={`group flex flex-col justify-between p-8 relative transition-all duration-500 bg-white border rounded-3xl overflow-hidden ${
                  plan.popular
                    ? "border-brand-brown ring-1 ring-brand-brown shadow-md -translate-y-2 lg:-translate-y-3"
                    : "border-brand-brown/10 hover:border-brand-brown hover:shadow-sm"
                }`}
              >
                {/* Popular highlight tag */}
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-brown border border-brand-gold text-white font-mono text-[8px] font-bold uppercase tracking-widest px-4 py-1">
                    ★ Most Popular Choice ★
                  </span>
                )}

                <div>
                  {/* Name and Tag */}
                  <div className="mb-6">
                    <span className="font-mono text-xs tracking-widest text-brand-gold uppercase font-bold">
                      {plan.name} Package
                    </span>
                    
                    {/* Price and Period */}
                    <div className="flex items-baseline mt-2.5">
                      <span className="font-serif text-4xl sm:text-5xl font-normal text-brand-heading tracking-tight">
                        {plan.price}
                      </span>
                      <span className="text-xs text-brand-body font-mono font-medium ml-2 uppercase tracking-wide">
                        / {plan.period}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-[1px] bg-brand-brown/10 mb-8" />

                  {/* Pricing Features */}
                  <ul className="space-y-4 mb-8 text-left font-sans">
                    {plan.features.map((feature, featureIdx) => (
                      <li key={featureIdx} className="flex items-start gap-3">
                        <span className="w-4 h-4 bg-brand-bg border border-brand-brown/25 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-brand-brown stroke-[3]" />
                        </span>
                        <span className="text-xs sm:text-sm text-brand-body leading-normal">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Call To Action button */}
                <button
                  onClick={() => setSelectedPlanFeedback(plan.name)}
                  className={`w-full py-3.5 font-sans text-xs font-bold tracking-widest uppercase transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 ${
                    plan.popular
                      ? "bg-brand-brown hover:bg-brand-gold text-white hover:text-brand-brown"
                      : "bg-brand-bg hover:bg-brand-brown text-brand-brown hover:text-white border border-brand-brown/20"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <span>{plan.ctaText}</span>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Secure trust stamp */}
        <div className="mt-12 text-center max-w-sm mx-auto p-4 bg-white border border-brand-brown/10 flex items-center justify-center gap-2.5 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0" />
          <span className="text-[10px] font-mono tracking-widest text-brand-body leading-none uppercase">
            SSL Secure Encryption & Cancel Anytime
          </span>
        </div>
      </div>

      {/* Pricing feedback prompt modal overlay */}
      <AnimatePresence>
        {selectedPlanFeedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPlanFeedback(null)}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-brand-bg border border-brand-brown/25 p-6 sm:p-8 max-w-md w-full shadow-md relative rounded-3xl overflow-hidden"
            >
              <button
                onClick={() => setSelectedPlanFeedback(null)}
                className="absolute top-4 right-4 text-brand-body hover:text-brand-heading text-xs uppercase tracking-widest border border-brand-brown/15 px-2.5 py-1"
              >
                ✕
              </button>
              <div className="text-center">
                <div className="w-10 h-10 bg-brand-brown text-brand-gold border border-brand-gold/30 flex items-center justify-center mx-auto mb-4">
                  ✓
                </div>
                <h4 className="font-serif text-lg font-bold text-brand-heading mb-2 uppercase tracking-wide">
                  Initiating {selectedPlanFeedback} Portal
                </h4>
                <p className="text-sm text-brand-body leading-relaxed mb-6">
                  You are setting up workspace allocations for the <strong>{selectedPlanFeedback}</strong> subscription pipeline. Our secure processor is instantiating your custom billing coordinates.
                </p>
                <div className="p-3 bg-white border border-brand-brown/15 text-[10px] text-brand-body flex justify-between font-mono mb-6 uppercase tracking-wider">
                  <span>SSL Encryption Status:</span>
                  <span className="text-emerald-700 font-bold">ACTIVE (AES_256)</span>
                </div>
                <button
                  onClick={() => setSelectedPlanFeedback(null)}
                  className="w-full py-3 bg-brand-brown text-white font-bold font-sans text-xs tracking-widest uppercase hover:bg-brand-gold hover:text-brand-brown transition-colors duration-200"
                >
                  Continue To checkout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
