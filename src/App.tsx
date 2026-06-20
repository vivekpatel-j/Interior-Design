/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import WhatYouCanDesign from "./components/WhatYouCanDesign";
import DesignStyles from "./components/DesignStyles";
import InteractiveHousePreview from "./components/InteractiveHousePreview";
import Features from "./components/Features";
import Pricing from "./components/Pricing";
import FinalCTA from "./components/FinalCTA";
import InteractiveModal from "./components/InteractiveModal";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [currentPage, setCurrentPage] = useState<"landing" | "login" | "signup" | "pricing" | "dashboard">("landing");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeStyle, setActiveStyle] = useState<string>("luxury");

  const openDesigningModal = () => {
    setIsModalOpen(true);
  };

  const closeDesigningModal = () => {
    setIsModalOpen(false);
    setSelectedFile(null); // Clear selected file when closed
  };

  const handleFileSelectionFromHero = (file: File) => {
    setSelectedFile(file);
    setIsModalOpen(true); // Automatically open modal workspace when plan is uploaded
  };

  const handleRoomCategoryTrigger = (roomId: string) => {
    // Jump straight to the interactive live previewer!
    const element = document.getElementById("interactive-preview");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    } else {
      setIsModalOpen(true);
    }
  };

  // If on the dark dashboard view, we bypass the default light structure completely
  if (currentPage === "dashboard") {
    return (
      <Dashboard onLogout={() => setCurrentPage("landing")} />
    );
  }

  return (
    <div id="atelier-landing-page" className="min-h-screen bg-brand-bg font-sans selection:bg-brand-gold selection:text-brand-brown antialiased flex flex-col justify-between">
      <div>
        {/* Sticky luxury navigation header */}
        <Navbar 
          currentPage={currentPage === "dashboard" ? "landing" : currentPage}
          onNavigate={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onStartDesigning={() => {
            // Take straight to premium Dashboard workspace or open classic modal
            setCurrentPage("dashboard");
          }} 
        />

        {/* Flexible Viewboard Swapping with smooth animations */}
        <main className="flex-grow">
          {currentPage === "landing" && (
            <>
              {/* Hero Section */}
              <Hero 
                onStartDesigning={() => setCurrentPage("dashboard")} 
                onFileSelect={handleFileSelectionFromHero} 
              />

              {/* Section 2: How It Works */}
              <HowItWorks />

              {/* Section 3: What You Can Design */}
              <WhatYouCanDesign onSelectCategory={handleRoomCategoryTrigger} />

              {/* Section 4: Design Styles */}
              <DesignStyles 
                selectedStyle={activeStyle} 
                onStyleSelect={(styleId) => setActiveStyle(styleId)} 
              />

              {/* Section 5: Interactive House Preview */}
              <InteractiveHousePreview />

              {/* Section 6: Features */}
              <Features />

              {/* Section 7: Pricing */}
              <Pricing />

              {/* Section 8: Final CTA */}
              <FinalCTA onStartDesigning={() => setCurrentPage("dashboard")} />
            </>
          )}

          {currentPage === "pricing" && (
            <div className="pt-8">
              <Pricing />
              <div className="max-w-5xl mx-auto pb-20 px-8 text-center text-xs text-brand-body uppercase tracking-wider font-mono">
                <p>Have questions about specialized custom architectural grids? Contact our Spatial Liaison.</p>
              </div>
            </div>
          )}

          {currentPage === "login" && (
            <Login 
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onSuccess={() => {
                // Direct login success redirects right to the Dark Dashboard
                setCurrentPage("dashboard");
              }}
            />
          )}

          {currentPage === "signup" && (
            <Signup 
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onSuccess={() => {
                // Direct signup success redirects right to the Dark Dashboard
                setCurrentPage("dashboard");
              }}
            />
          )}
        </main>
      </div>

      {/* Interactive Blueprint Workstation Modal Overlay */}
      <InteractiveModal 
        isOpen={isModalOpen} 
        onClose={closeDesigningModal} 
        initialFile={selectedFile} 
      />
    </div>
  );
}
