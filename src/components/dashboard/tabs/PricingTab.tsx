const PLANS = [
    { tier: "Atelier Standard", price: "FREE", sub: "Perfect for sketching simple floor layout vectors.", cta: "Current Tier", highlight: false },
    { tier: "Creative Pro Concierge", price: "₹ 14,999/year", sub: "Photorealistic 4K rendering, limitless uploads, smart cost estimator.", cta: "Upgrade Pro", highlight: true },
    { tier: "Enterprise Studio", price: "Custom", sub: "Custom APIs for premium boutique firms and architectural scale calibrations.", cta: "Contact Concierge", highlight: false },
];

export default function PricingTab() {
    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="text-center"><h1 className="font-serif text-3xl uppercase tracking-wider text-[#3D3A36]">Curator Premium pricing plans</h1></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                {PLANS.map(plan => (
                    <div key={plan.tier}
                        className={`bg-white p-6 rounded-2xl text-center flex flex-col min-h-[300px] relative ${plan.highlight ? "border-2 border-[#C5A880] shadow-md" : "border border-[#EBE6DD] shadow-sm"}`}>
                        {plan.highlight && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#C5A880] text-white font-mono text-[9px] uppercase tracking-widest px-3 py-1 rounded-full font-bold">Most Popular</span>}
                        <div className="space-y-4 flex-grow">
                            <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wide">{plan.tier}</span>
                            <h3 className="font-serif text-xl font-bold">{plan.price}</h3>
                            <p className="text-xs text-zinc-500 leading-normal">{plan.sub}</p>
                        </div>
                        <button className={`w-full mt-6 py-2 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all ${plan.highlight ? "bg-[#C5A880] hover:bg-zinc-800 text-white" : "border border-stone-200 hover:bg-stone-50 text-[#7B746C]"}`}>
                            {plan.cta}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}