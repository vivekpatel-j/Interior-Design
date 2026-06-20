import React, { useState, useEffect } from "react";
import { Sparkles, Armchair, ChevronRight, Gem, Lock, Menu, X } from "lucide-react";

interface NavbarProps {
  currentPage: "landing" | "login" | "signup" | "pricing";
  onNavigate: (page: "landing" | "login" | "signup" | "pricing") => void;
  onStartDesigning: () => void;
}

export default function Navbar({ currentPage, onNavigate, onStartDesigning }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Monitor screen scroll to add sticky elevation shadow
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (currentPage !== "landing") {
      onNavigate("landing");
      // Wait briefly for landing page to mount before scrolling
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handlePricingClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    onNavigate("pricing");
    // Scroll to pricing section if landing is preferred, or display dedicated state
    setTimeout(() => {
      const element = document.getElementById("pricing");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? "bg-brand-bg/95 backdrop-blur-md shadow-sm border-b border-brand-brown/10 py-3"
            : "bg-brand-bg/90 backdrop-blur-sm border-b border-brand-brown/5 py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo on the left */}
            <div
              onClick={() => { onNavigate("landing"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="flex items-center gap-3 select-none cursor-pointer group"
            >
              <div className="w-8 h-8 bg-brand-brown rotate-45 flex items-center justify-center border border-brand-gold/30 shrink-0 transform group-hover:rotate-90 transition-transform duration-500">
                <Armchair className="-rotate-45 w-4 h-4 text-brand-gold" />
              </div>
              <div className="ml-0.5">
                <span className="font-serif text-base sm:text-lg font-bold tracking-tight text-brand-heading uppercase">
                  Atelier<span className="italic text-brand-gold font-normal">.ai</span>
                </span>
                <p className="text-[8px] tracking-[0.25em] text-brand-gold font-mono uppercase -mt-0.5">
                  AI Interior Suite
                </p>
              </div>
            </div>

            {/* Desktop Navigation Link Cluster */}
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-[10px] font-bold uppercase tracking-widest text-brand-body">
              <a
                href="#features"
                onClick={(e) => handleLinkClick(e, "features")}
                className="hover:text-brand-heading transition-colors py-1.5 border-b border-transparent hover:border-brand-gold"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => handleLinkClick(e, "how-it-works")}
                className="hover:text-brand-heading transition-colors py-1.5 border-b border-transparent hover:border-brand-gold"
              >
                How It Works
              </a>
              <a
                href="#design-styles"
                onClick={(e) => handleLinkClick(e, "design-styles")}
                className="hover:text-brand-heading transition-colors py-1.5 border-b border-transparent hover:border-brand-gold"
              >
                Design Styles
              </a>
              <a
                href="#pricing"
                onClick={handlePricingClick}
                className="flex items-center gap-1.5 hover:text-brand-heading transition-colors py-1.5 border-b border-transparent hover:border-brand-gold"
              >
                <Gem className="w-3.5 h-3.5 text-brand-gold shrink-0 animate-pulse" />
                <span>Pricing</span>
              </a>
            </nav>

            {/* Right Side Buttons: Login, Get Started */}
            <div className="hidden lg:flex items-center gap-4 xl:gap-6">
              <button
                onClick={() => onNavigate("login")}
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-body hover:text-brand-heading transition-colors py-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>Login</span>
              </button>

              <button
                onClick={onStartDesigning}
                className="group relative flex items-center gap-2 px-5 py-2.5 bg-brand-brown hover:bg-brand-gold text-white hover:text-brand-brown text-[10px] font-semibold tracking-widest uppercase transition-all duration-300 transform active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold group-hover:text-brand-brown" />
                <span>Get Started</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Mobile Actions Overlay: Hamburger Icon and Sparkles */}
            <div className="flex lg:hidden items-center gap-3">
              <button
                onClick={onStartDesigning}
                className="p-2 bg-brand-brown text-white hover:bg-brand-gold hover:text-brand-brown transition-colors"
                aria-label="Start Designing"
              >
                <Sparkles className="w-4 h-4 text-brand-gold" />
              </button>
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-brand-heading bg-white border border-brand-brown/10"
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Accessible Responsive Mobile Hamburger Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          {/* Overlay background blur */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="fixed top-0 right-0 w-4/5 max-w-sm h-full bg-brand-bg text-brand-heading p-6 shadow-2xl border-l border-brand-brown/15 flex flex-col justify-between">
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-brand-brown/10 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-brand-brown rotate-45 flex items-center justify-center border border-brand-gold/10">
                    <Armchair className="-rotate-45 w-3.5 h-3.5 text-brand-gold" />
                  </div>
                  <span className="font-serif text-sm font-bold tracking-wider text-brand-heading uppercase">
                    Atelier<span className="text-brand-gold">.ai</span>
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 px-2.5 border border-brand-brown/15 text-brand-heading hover:bg-brand-brown hover:text-white transition-all text-xs font-bold font-mono"
                >
                  ✕
                </button>
              </div>

              {/* Drawer navigation links */}
              <nav className="flex flex-col gap-4 font-mono text-[10px] font-bold uppercase tracking-widest text-brand-body text-left">
                <a
                  href="#features"
                  onClick={(e) => handleLinkClick(e, "features")}
                  className="p-3 bg-white border border-brand-brown/5 hover:border-brand-gold transition-colors flex items-center justify-between"
                >
                  <span>Features</span>
                  <ChevronRight className="w-4 h-4 text-brand-gold" />
                </a>
                <a
                  href="#how-it-works"
                  onClick={(e) => handleLinkClick(e, "how-it-works")}
                  className="p-3 bg-white border border-brand-brown/5 hover:border-brand-gold transition-colors flex items-center justify-between"
                >
                  <span>How It Works</span>
                  <ChevronRight className="w-4 h-4 text-brand-gold" />
                </a>
                <a
                  href="#design-styles"
                  onClick={(e) => handleLinkClick(e, "design-styles")}
                  className="p-3 bg-white border border-brand-brown/5 hover:border-brand-gold transition-colors flex items-center justify-between"
                >
                  <span>Design Styles</span>
                  <ChevronRight className="w-4 h-4 text-brand-gold" />
                </a>
                <a
                  href="#pricing"
                  onClick={handlePricingClick}
                  className="p-3 bg-white border border-brand-brown/5 hover:border-brand-gold transition-colors flex items-center justify-between font-bold"
                >
                  <span className="flex items-center gap-2">
                    <Gem className="w-4 h-4 text-brand-gold animate-bounce" />
                    Pricing Models
                  </span>
                  <ChevronRight className="w-4 h-4 text-brand-gold" />
                </a>
              </nav>
            </div>

            {/* Bottom Actions inside drawer */}
            <div className="pt-6 border-t border-brand-brown/10 space-y-3">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigate("login");
                }}
                className="w-full py-3 bg-white hover:bg-brand-bg text-brand-heading border border-brand-brown/15 text-[10px] font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-brand-gold" />
                <span>Login</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onStartDesigning();
                }}
                className="w-full py-3.5 bg-brand-brown hover:bg-brand-gold text-white hover:text-brand-brown text-[10px] font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                <span>Get Started Workspace</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
