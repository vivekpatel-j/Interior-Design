import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence } from "motion/react";
import { SAMPLE_BLUEPRINTS } from "../data/dashboardData";
import { validateFloorPlanImage, fileToBase64 } from "../lib/imageValidation";
import { apiAnalyzeFloorPlan, apiGenerateRoomImage } from "../lib/geminiApi";
import { getRoomFallback } from "../lib/roomFallback";
import { hi3dGenerateModelForRoom } from "../lib/hi3D";
import {
  DEFAULT_ROOM_CONFIG, INITIAL_PROJECTS, SHOWROOM_PALETTES, DEFAULT_ROOMS,
} from "../constants/dashboard.constants";
import type {
  DashboardProps, Project, RoomConfig, FloorPlanAnalysis, ProjectStep,
  DashboardTabId, TimeOfDay, CurrencyCode, RoomListItem, GeneratedRoomImages,
  RoomHi3DModels, Hi3DGenerationStage,
} from "../types/dashboard.types";

import ApiKeyBanner from "../components/ApiKeyBanner";
import RoomEditModal from "../components/RoomEditModal";
import Header from "../components/dashboard/Header";
import ProjectStepBar from "../components/dashboard/ProjectStepBar";
import WaypointImagePopup from "../components/dashboard/WaypointImagePopup";

import DashboardTab from "../components/dashboard/tabs/DashboardTab";
import ProjectsTab from "../components/dashboard/tabs/ProjectsTab";
import LibraryTab from "../components/dashboard/tabs/LibraryTab";
import PricingTab from "../components/dashboard/tabs/PricingTab";
import SettingsTab from "../components/dashboard/tabs/SettingsTab";

import UploadPlanStep from "../components/dashboard/steps/UploadPlanStep";
import AiAnalysisStep from "../components/dashboard/steps/AiAnalysisStep";
import HouseOverviewStep from "../components/dashboard/steps/HouseOverviewStep";
import PreferencesStep from "../components/dashboard/steps/PreferencesStep";
import RoomDesignStep from "../components/dashboard/steps/RoomDesignStep";
import WalkthroughStep from "../components/dashboard/steps/WalkthroughStep";
import CostStep from "../components/dashboard/steps/CostStep";
import ExportStep from "../components/dashboard/steps/ExportStep";

const IDLE_HI3D_STATE = {
  stage: "idle" as Hi3DGenerationStage,
  taskId: null,
  modelUrl: null,
  coverUrl: null,
  message: "Ready to generate",
  error: null,
  startedAt: null,
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard({ onLogout }: DashboardProps) {
  const [currentTab, setCurrentTab] = useState<DashboardTabId>("dashboard");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectsList, setProjectsList] = useState<Project[]>(INITIAL_PROJECTS);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activePalette, setActivePalette] = useState(SHOWROOM_PALETTES[0]);

  const [projectStep, setProjectStep] = useState<ProjectStep>("upload-plan");

  const [selectedRoomId, setSelectedRoomId] = useState<string>("bedroom");
  const [selectedStyleId, setSelectedStyleId] = useState<string>("luxury");

  // Upload state
  const [selectedBlueprint, setSelectedBlueprint] = useState<any>(SAMPLE_BLUEPRINTS[0]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validation, setValidation] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  // AI analysis state
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLabel, setScanLabel] = useState("Initialising spatial indexer…");
  const [analysis, setAnalysis] = useState<FloorPlanAnalysis | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const analysisRan = useRef(false);
  const [selectedAnalysisRoomId, setSelectedAnalysisRoomId] = useState<string | null>(null);

  // Preferences
  const [location, setLocation] = useState("Surat, Gujarat, India");
  const [aestheticStyle, setAestheticStyle] = useState("luxury");
  const [furnished, setFurnished] = useState(true);
  const [globalTimeOfDay, setGlobalTimeOfDay] = useState<TimeOfDay>("day");
  const [globalWallFinish, setGlobalWallFinish] = useState("Alabaster Clay");
  const [roomConfigs, setRoomConfigs] = useState<Record<string, RoomConfig>>({});
  const [editingRoom, setEditingRoom] = useState<{ id: string; name: string } | null>(null);

  // Generated images
  const [generatedImages, setGeneratedImages] = useState<Record<string, GeneratedRoomImages>>({});
  const [generatingImages, setGeneratingImages] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationLabel, setGenerationLabel] = useState("");

  // Room design / walkthrough
  const [isDayMode, setIsDayMode] = useState(true);
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [walkthroughProgress, setWalkthroughProgress] = useState(45);
  const [activeWaypointRoom, setActiveWaypointRoom] = useState<string | null>(null);

  // ── Per-room 3D models (Hi3D) — shared between RoomDesignStep & WalkthroughStep ──
  const [room3DModels, setRoom3DModels] = useState<RoomHi3DModels>({});
  const hi3dAbortControllers = useRef<Record<string, AbortController>>({});

  // Cost
  const [budgetLimit, setBudgetLimit] = useState(1250000);
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>("INR");

  // Export
  const [exportPDF, setExportPDF] = useState(true);
  const [exportHD, setExportHD] = useState(true);
  const [exportCAD, setExportCAD] = useState(true);
  const [exportSuccess, setExportSuccess] = useState(false);

  // ── Derived room list ─────────────────────────────────────────────────────
  const allRooms: RoomListItem[] = React.useMemo(() => {
    if (analysis && analysis.rooms.length > 0) {
      return analysis.rooms.map(r => ({ id: r.id, name: r.type, position: r.position }));
    }
    return DEFAULT_ROOMS;
  }, [analysis]);

  // Init room configs when rooms change
  useEffect(() => {
    setRoomConfigs(prev => {
      const next = { ...prev };
      allRooms.forEach(r => {
        if (!next[r.id]) next[r.id] = { ...DEFAULT_ROOM_CONFIG, wallFinish: globalWallFinish };
      });
      return next;
    });
  }, [allRooms.length]);

  const applyGlobalWall = () => {
    setRoomConfigs(prev => {
      const next = { ...prev };
      allRooms.forEach(r => {
        next[r.id] = { ...(next[r.id] ?? DEFAULT_ROOM_CONFIG), wallFinish: globalWallFinish };
      });
      return next;
    });
  };

  // Walkthrough autoplay
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isPlayingWalkthrough) {
      interval = setInterval(() => setWalkthroughProgress(p => p >= 100 ? 0 : p + 3), 120);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isPlayingWalkthrough]);

  // ── AI analysis effect ────────────────────────────────────────────────────
  useEffect(() => {
    if (projectStep !== "ai-analysis" || analysisRan.current || !customFile) return;
    analysisRan.current = true;
    setAnalysisComplete(false);
    setAnalysisError(null);
    setScanProgress(0);
    setScanLabel("Initialising spatial indexer…");

    (async () => {
      try {
        const base64 = await fileToBase64(customFile);
        const mime = customFile.type === "image/png" ? "image/png"
          : customFile.type === "image/webp" ? "image/webp"
            : "image/jpeg";

        const result = await apiAnalyzeFloorPlan(base64, mime, (pct, label) => {
          setScanProgress(pct);
          setScanLabel(label);
        });

        setAnalysis(result);
        setAnalysisComplete(true);
        if (result.rooms.length > 0) {
          setSelectedAnalysisRoomId(result.rooms[0].id);
          setSelectedRoomId(result.rooms[0].id);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error occurred.";
        setAnalysisError(msg);
        setScanProgress(0);
      }
    })();
  }, [projectStep, customFile]);

  // Reset analysis when file changes
  useEffect(() => {
    analysisRan.current = false;
    setAnalysis(null);
    setAnalysisComplete(false);
    setAnalysisError(null);
    setSelectedAnalysisRoomId(null);
    setRoom3DModels({}); // new floor plan → old per-room 3D models no longer apply
  }, [customFile]);

  // ── Generate ALL room images ──────────────────────────────────────────────
  const generateAllRoomImages = useCallback(async () => {
    setGeneratingImages(true);
    setGenerationProgress(0);

    const total = allRooms.length * 2;
    let done = 0;
    const results: Record<string, GeneratedRoomImages> = {};

    for (const room of allRooms) {
      const config = roomConfigs[room.id] ?? DEFAULT_ROOM_CONFIG;
      results[room.id] = { day: null, night: null };

      setGenerationLabel(`Rendering ${room.name} · Daytime…`);
      const dayImg = await apiGenerateRoomImage(room.name, config, aestheticStyle, furnished, "day", location);
      results[room.id].day = dayImg ?? getRoomFallback(room.name, "day");
      done++;
      setGenerationProgress(Math.round((done / total) * 100));
      setGeneratedImages({ ...results });

      setGenerationLabel(`Rendering ${room.name} · Nighttime…`);
      const nightImg = await apiGenerateRoomImage(room.name, config, aestheticStyle, furnished, "night", location);
      results[room.id].night = nightImg ?? getRoomFallback(room.name, "night");
      done++;
      setGenerationProgress(Math.round((done / total) * 100));
      setGeneratedImages({ ...results });
    }

    setGeneratingImages(false);
    setGenerationLabel("All rooms rendered.");
    setProjectStep("room-design");
    if (allRooms.length > 0) setSelectedRoomId(allRooms[0].id);
  }, [allRooms, roomConfigs, aestheticStyle, furnished, location]);

  // ── Regenerate single room ────────────────────────────────────────────────
  const regenerateSingleRoom = useCallback(async (roomId: string, roomName: string) => {
    const config = roomConfigs[roomId] ?? DEFAULT_ROOM_CONFIG;
    setGeneratedImages(prev => ({ ...prev, [roomId]: { day: null, night: null } }));

    const [dayImg, nightImg] = await Promise.all([
      apiGenerateRoomImage(roomName, config, aestheticStyle, furnished, "day", location),
      apiGenerateRoomImage(roomName, config, aestheticStyle, furnished, "night", location),
    ]);

    setGeneratedImages(prev => ({
      ...prev,
      [roomId]: {
        day: dayImg ?? getRoomFallback(roomName, "day"),
        night: nightImg ?? getRoomFallback(roomName, "night"),
      },
    }));

    // The room's render changed — any previously generated 3D model is stale.
    setRoom3DModels(prev => {
      if (!prev[roomId]) return prev;
      const next = { ...prev };
      delete next[roomId];
      return next;
    });
  }, [roomConfigs, aestheticStyle, furnished, location]);

  // ── Per-room 3D model generation (Hi3D) ───────────────────────────────────
  const handleGenerate3D = useCallback((roomId: string) => {
    const sourceImg = generatedImages[roomId]?.day ?? generatedImages[roomId]?.night;
    if (!sourceImg) return;

    // Cancel any in-flight generation for this room before starting a new one
    hi3dAbortControllers.current[roomId]?.abort();
    const controller = new AbortController();
    hi3dAbortControllers.current[roomId] = controller;

    setRoom3DModels(prev => ({
      ...prev,
      [roomId]: {
        stage: "auth",
        taskId: null,
        modelUrl: null,
        coverUrl: null,
        message: "Authenticating with Hi3D…",
        error: null,
        startedAt: Date.now(),
      },
    }));

    hi3dGenerateModelForRoom(
      sourceImg,
      roomId,
      (stage, msg) => {
        setRoom3DModels(prev => ({
          ...prev,
          [roomId]: {
            ...(prev[roomId] ?? IDLE_HI3D_STATE),
            stage: stage as Hi3DGenerationStage,
            message: msg,
          },
        }));
      },
      undefined,
      controller.signal,
    )
      .then(result => {
        setRoom3DModels(prev => ({
          ...prev,
          [roomId]: {
            ...(prev[roomId] ?? IDLE_HI3D_STATE),
            stage: "success",
            taskId: result.task_id,
            modelUrl: result.url ?? null,
            coverUrl: result.cover_url ?? null,
            message: "3D model ready!",
            error: null,
          },
        }));
      })
      .catch(err => {
        // Don't surface an error state if this was an intentional cancel
        if (controller.signal.aborted) return;
        setRoom3DModels(prev => ({
          ...prev,
          [roomId]: {
            ...(prev[roomId] ?? IDLE_HI3D_STATE),
            stage: "failed",
            message: "Generation failed",
            error: err instanceof Error ? err.message : "Unknown error",
          },
        }));
      });
  }, [generatedImages]);

  const handleCancel3D = useCallback((roomId: string) => {
    hi3dAbortControllers.current[roomId]?.abort();
    setRoom3DModels(prev => ({
      ...prev,
      [roomId]: { ...IDLE_HI3D_STATE },
    }));
  }, []);

  // ── File upload helpers ───────────────────────────────────────────────────
  const handleRealFile = async (file: File) => {
    setCustomFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setValidation(null);
    setIsValidating(true);
    setUploadProgress(0);

    const result = await validateFloorPlanImage(file);
    setValidation(result);
    setIsValidating(false);

    if (result.valid) {
      setUploadProgress(10);
      const intv = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) { clearInterval(intv); setProjectStep("ai-analysis"); return 100; }
          return prev + 18;
        });
      }, 80);
    }
  };

  const handleUploadFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleRealFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleRealFile(f);
  };

  const handleClearFile = () => {
    setCustomFile(null);
    setPreviewUrl(null);
    setValidation(null);
    setUploadProgress(0);
  };

  const handleSelectPreloadedBlueprint = (blueprint: any) => {
    setSelectedBlueprint(blueprint);
    setCustomFile(null); setPreviewUrl(null);
    setScanProgress(0); setAnalysisComplete(false);
    setAnalysis(null); setSelectedAnalysisRoomId(null);

    let mockPct = 0; let labelIdx = 0;
    const mockLabels = [
      "Parsing geometry…", "Detecting walls…", "Isolating rooms…",
      "Classifying zones…", "Mapping services…", "Indexing layout…",
    ];
    const intv = setInterval(() => {
      mockPct = Math.min(mockPct + 8, 92);
      setScanProgress(mockPct);
      setScanLabel(mockLabels[labelIdx % mockLabels.length]);
      labelIdx++;
      if (mockPct >= 92) clearInterval(intv);
    }, 120);
    setProjectStep("ai-analysis");
  };

  const handleOpenProject = (project: Project) => {
    setActiveProject(project);
    setCustomFile(null); setPreviewUrl(null);
    setAnalysis(null); setAnalysisComplete(false); setSelectedAnalysisRoomId(null);
    if (project.progress === 100) setProjectStep("export");
    else if (project.progress >= 70) setProjectStep("walkthrough");
    else if (project.progress >= 30) setProjectStep("room-design");
    else setProjectStep("upload-plan");
  };

  const handleCreateNewProject = () => {
    const newProj: Project = {
      id: `proj-${Date.now()}`, name: "My Dream Summer Villa", type: "Modern Luxury Home",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
      progress: 10, status: "Fresh Upload Draft", style: "Luxury", date: "Just created",
      notes: "Custom design curated for comfortable multi-generation family resort layouts.",
    };
    setProjectsList([newProj, ...projectsList]);
    setActiveProject(newProj);
    setCustomFile(null); setValidation(null); setUploadProgress(0); setPreviewUrl(null);
    setProjectStep("upload-plan");
  };

  const formatCostValue = (value: number) => {
    const rate = currencyCode === "USD" ? 0.012 : 1;
    return `${currencyCode === "INR" ? "₹" : "$"}${Math.round(value * rate).toLocaleString()}`;
  };

  const overviewPlanImage = previewUrl || selectedBlueprint?.url || null;

  const currentRoomImg =
    generatedImages[selectedRoomId]?.[isDayMode ? "day" : "night"] ??
    getRoomFallback(
      allRooms.find(r => r.id === selectedRoomId)?.name ?? selectedRoomId,
      isDayMode ? "day" : "night"
    );

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#3D3A36] font-sans antialiased selection:bg-[#E2D8C9] overflow-x-hidden flex flex-col">

      <ApiKeyBanner />

      <Header
        activeProject={!!activeProject}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        notificationsOpen={notificationsOpen}
        setNotificationsOpen={setNotificationsOpen}
        onLogoClick={() => { setActiveProject(null); setCurrentTab("dashboard"); }}
        onLogout={onLogout}
      />

      {activeProject && (
        <ProjectStepBar
          activeProject={activeProject}
          projectStep={projectStep}
          onBack={() => setActiveProject(null)}
          onStepClick={step => { setExportSuccess(false); setProjectStep(step); }}
        />
      )}

      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8 lg:p-12 space-y-10">

        {!activeProject && currentTab === "dashboard" && (
          <DashboardTab
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            projectsList={projectsList}
            selectedStyleId={selectedStyleId}
            setSelectedStyleId={setSelectedStyleId}
            onCreateNewProject={handleCreateNewProject}
            onOpenProject={handleOpenProject}
          />
        )}

        {!activeProject && currentTab === "projects" && (
          <ProjectsTab projectsList={projectsList} onOpenProject={handleOpenProject} />
        )}

        {!activeProject && currentTab === "library" && (
          <LibraryTab activePalette={activePalette} setActivePalette={setActivePalette} />
        )}

        {!activeProject && currentTab === "pricing" && <PricingTab />}

        {!activeProject && currentTab === "settings" && <SettingsTab />}

        {/* ════════════════════════════════════════════════════════════════════
            PROJECT WORKFLOW STEPS
        ════════════════════════════════════════════════════════════════════ */}
        {activeProject && (
          <div className="space-y-8">
            <AnimatePresence mode="wait">

              {projectStep === "upload-plan" && (
                <UploadPlanStep
                  isDragging={isDragging}
                  setIsDragging={setIsDragging}
                  previewUrl={previewUrl}
                  customFile={customFile}
                  validation={validation}
                  isValidating={isValidating}
                  uploadProgress={uploadProgress}
                  fileInputRef={fileInputRef}
                  onDrop={handleDrop}
                  onUploadFileChange={handleUploadFileChange}
                  onClearFile={handleClearFile}
                  onSelectPreloadedBlueprint={handleSelectPreloadedBlueprint}
                />
              )}

              {projectStep === "ai-analysis" && (
                <AiAnalysisStep
                  customFile={customFile}
                  analysisError={analysisError}
                  scanProgress={scanProgress}
                  scanLabel={scanLabel}
                  analysis={analysis}
                  analysisComplete={analysisComplete}
                  onBackToUpload={() => { setAnalysisError(null); setProjectStep("upload-plan"); }}
                  onContinue={() => setProjectStep("house-overview")}
                />
              )}

              {projectStep === "house-overview" && (
                <HouseOverviewStep
                  overviewPlanImage={overviewPlanImage}
                  analysis={analysis}
                  selectedAnalysisRoomId={selectedAnalysisRoomId}
                  selectedRoomId={selectedRoomId}
                  setSelectedAnalysisRoomId={setSelectedAnalysisRoomId}
                  setSelectedRoomId={setSelectedRoomId}
                  onContinue={() => setProjectStep("preferences")}
                />
              )}

              {projectStep === "preferences" && (
                <PreferencesStep
                  location={location}
                  aestheticStyle={aestheticStyle}
                  setAestheticStyle={setAestheticStyle}
                  furnished={furnished}
                  setFurnished={setFurnished}
                  globalTimeOfDay={globalTimeOfDay}
                  setGlobalTimeOfDay={setGlobalTimeOfDay}
                  setIsDayMode={setIsDayMode}
                  globalWallFinish={globalWallFinish}
                  setGlobalWallFinish={setGlobalWallFinish}
                  applyGlobalWall={applyGlobalWall}
                  allRooms={allRooms}
                  roomConfigs={roomConfigs}
                  setEditingRoom={setEditingRoom}
                  generatingImages={generatingImages}
                  generationProgress={generationProgress}
                  generationLabel={generationLabel}
                  generatedImages={generatedImages}
                  onGenerateAllRoomImages={generateAllRoomImages}
                />
              )}

              {projectStep === "room-design" && (
                <RoomDesignStep
                  allRooms={allRooms}
                  selectedRoomId={selectedRoomId}
                  setSelectedRoomId={setSelectedRoomId}
                  isDayMode={isDayMode}
                  setIsDayMode={setIsDayMode}
                  generatedImages={generatedImages}
                  roomConfigs={roomConfigs}
                  overviewPlanImage={overviewPlanImage}
                  aestheticStyle={aestheticStyle}
                  furnished={furnished}
                  currentRoomImg={currentRoomImg}
                  setEditingRoom={setEditingRoom}
                  setActiveWaypointRoom={setActiveWaypointRoom}
                  onRegenerateRoom={regenerateSingleRoom}
                  onContinue={() => setProjectStep("walkthrough")}
                  room3DModels={room3DModels}
                  onGenerate3D={handleGenerate3D}
                />
              )}

              {/* ── WalkthroughStep: per-room 3D models, sourced from generatedImages ── */}
              {projectStep === "walkthrough" && (
                <WalkthroughStep
                  currentRoomImg={currentRoomImg}
                  isPlayingWalkthrough={isPlayingWalkthrough}
                  setIsPlayingWalkthrough={setIsPlayingWalkthrough}
                  isDayMode={isDayMode}
                  setIsDayMode={setIsDayMode}
                  walkthroughProgress={walkthroughProgress}
                  setWalkthroughProgress={setWalkthroughProgress}
                  allRooms={allRooms}
                  selectedRoomId={selectedRoomId}
                  setSelectedRoomId={setSelectedRoomId}
                  onContinue={() => setProjectStep("cost")}
                  generatedImages={generatedImages}
                  room3DModels={room3DModels}
                  onGenerate3D={handleGenerate3D}
                  onCancel3D={handleCancel3D}
                />
              )}

              {projectStep === "cost" && (
                <CostStep
                  budgetLimit={budgetLimit}
                  setBudgetLimit={setBudgetLimit}
                  currencyCode={currencyCode}
                  setCurrencyCode={setCurrencyCode}
                  formatCostValue={formatCostValue}
                  onContinue={() => setProjectStep("export")}
                />
              )}

              {projectStep === "export" && (
                <ExportStep
                  exportPDF={exportPDF}
                  setExportPDF={setExportPDF}
                  exportHD={exportHD}
                  setExportHD={setExportHD}
                  exportCAD={exportCAD}
                  setExportCAD={setExportCAD}
                  exportSuccess={exportSuccess}
                  setExportSuccess={setExportSuccess}
                  onReviseSteps={() => { setExportSuccess(false); setProjectStep("upload-plan"); }}
                  onReturnToDashboard={() => { setExportSuccess(false); setActiveProject(null); }}
                />
              )}

            </AnimatePresence>
          </div>
        )}
      </main>

      {editingRoom && (
        <RoomEditModal
          roomName={editingRoom.name}
          config={roomConfigs[editingRoom.id] ?? DEFAULT_ROOM_CONFIG}
          onSave={config => {
            setRoomConfigs(prev => ({ ...prev, [editingRoom.id]: config }));
            if (generatedImages[editingRoom.id] !== undefined) {
              regenerateSingleRoom(editingRoom.id, editingRoom.name);
            }
          }}
          onClose={() => setEditingRoom(null)}
        />
      )}

      {activeWaypointRoom && (
        <WaypointImagePopup
          roomId={activeWaypointRoom}
          allRooms={allRooms}
          generatedImages={generatedImages}
          isDayMode={isDayMode}
          setIsDayMode={setIsDayMode}
          aestheticStyle={aestheticStyle}
          location={location}
          onClose={() => setActiveWaypointRoom(null)}
        />
      )}

      <footer className="w-full py-6 bg-white border-t border-[#EBE6DD] text-center font-mono text-[9px] tracking-widest text-[#9A938A] uppercase mt-12">
        © 2026 Atelier.studio Space Architect Suite • Licensed to client Dilip Chavda • Made with luxury design values
      </footer>
    </div>
  );
}