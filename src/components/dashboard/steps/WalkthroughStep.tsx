import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Sun, Moon, Play, Pause, Camera, ArrowRight,
    Box, RefreshCw, Download, AlertTriangle, Loader2,
    Maximize2, RotateCcw, ZoomIn, ChevronRight,
} from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type {
    RoomListItem,
    Hi3DModelState,
    Hi3DGenerationStage,
    RoomHi3DModels,
    GeneratedRoomImages,
} from "../../../types/dashboard.types";

// ── Props ────────────────────────────────────────────────────────────────────

interface WalkthroughStepProps {
    currentRoomImg: string;
    isPlayingWalkthrough: boolean;
    setIsPlayingWalkthrough: (v: boolean) => void;
    isDayMode: boolean;
    setIsDayMode: (v: boolean) => void;
    walkthroughProgress: number;
    setWalkthroughProgress: (v: number) => void;
    allRooms: RoomListItem[];
    selectedRoomId: string;
    setSelectedRoomId: (id: string) => void;
    onContinue: () => void;
    // ── Per-room generated renders (used as Hi3D source image) ───────────────
    generatedImages: Record<string, GeneratedRoomImages>;
    // ── Per-room 3D model state — lifted to parent so RoomDesignStep &
    //    WalkthroughStep share the same generation state/results ────────────
    room3DModels: RoomHi3DModels;
    onGenerate3D: (roomId: string) => void;
    onCancel3D?: (roomId: string) => void;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const STAGE_PROGRESS: Record<Hi3DGenerationStage, number> = {
    idle: 0,
    auth: 8,
    submit: 20,
    created: 30,
    queueing: 40,
    processing: 65,
    success: 100,
    failed: 0,
};

const STAGE_LABELS: Record<Hi3DGenerationStage, string> = {
    idle: "Ready to generate",
    auth: "Authenticating with Hi3D…",
    submit: "Uploading room render…",
    created: "Task created, entering queue…",
    queueing: "Waiting in processing queue…",
    processing: "Generating 3D geometry & textures…",
    success: "3D model ready!",
    failed: "Generation failed",
};

const IDLE_STATE: Hi3DModelState = {
    stage: "idle",
    taskId: null,
    modelUrl: null,
    coverUrl: null,
    message: "Ready to generate",
    error: null,
    startedAt: null,
};

function useElapsedTimer(running: boolean, startedAt: number | null) {
    const [elapsed, setElapsed] = useState(0);
    useEffect(() => {
        if (!running || !startedAt) { setElapsed(0); return; }
        const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
        return () => clearInterval(id);
    }, [running, startedAt]);
    return elapsed;
}

// ── Room shell dimensions (meters) ───────────────────────────────────────────
// Hi3D only ever returns a model of the furniture it was given (it's an
// object-level reconstruction service, not a full-scene one), so the "room"
// around it is built procedurally here instead of expected from the GLB.
// Swap these constants for real per-room measurements when you have them
// (e.g. pull from RoomListItem if you add width/depth/height fields there).
const ROOM_WIDTH = 4.2;   // X axis
const ROOM_DEPTH = 5.0;   // Z axis
const ROOM_HEIGHT = 2.7;  // Y axis

// Target real-world size (meters) for the furniture model's largest
// horizontal footprint dimension, since Hi3D GLBs come back in arbitrary
// scale with no real-world units.
const FURNITURE_TARGET_SIZE = 2.1;

// ── Three.js GLB Viewer ──────────────────────────────────────────────────────

interface ModelViewerProps {
    glbUrl: string;
    isDayMode: boolean;
}

function buildRoomShell(scene: THREE.Scene, isDayMode: boolean) {
    const group = new THREE.Group();
    group.name = "room-shell";

    const wallColor = isDayMode ? 0xeae3d6 : 0x2a2622;
    const floorColor = isDayMode ? 0xb89868 : 0x342b20;
    const ceilingColor = isDayMode ? 0xf7f3ea : 0x1f1c19;

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.9, metalness: 0 });
    const floorMat = new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.7, metalness: 0.05 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: ceilingColor, roughness: 1, side: THREE.FrontSide });

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH, ROOM_DEPTH), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    group.add(floor);

    // Ceiling (normal faces down, into the room)
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH, ROOM_DEPTH), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, ROOM_HEIGHT, 0);
    group.add(ceiling);

    // Back wall (faces +Z, into the room)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH, ROOM_HEIGHT), wallMat);
    backWall.position.set(0, ROOM_HEIGHT / 2, -ROOM_DEPTH / 2);
    backWall.receiveShadow = true;
    group.add(backWall);

    // Left wall (faces +X, into the room)
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT), wallMat.clone());
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0);
    leftWall.receiveShadow = true;
    group.add(leftWall);

    // Right wall (faces -X, into the room) — this one carries the window
    const rightWallMat = wallMat.clone();
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT), rightWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0);
    rightWall.receiveShadow = true;
    group.add(rightWall);

    // Front of the room is intentionally left open so the orbit camera can
    // sit "outside" looking in, like the reference renders.

    // ── Simple window on the right wall ───────────────────────────────────
    const windowW = ROOM_DEPTH * 0.45;
    const windowH = ROOM_HEIGHT * 0.55;
    const windowMat = new THREE.MeshStandardMaterial({
        color: isDayMode ? 0xdfeeff : 0x101820,
        emissive: isDayMode ? 0xbfe0ff : 0x223344,
        emissiveIntensity: isDayMode ? 0.9 : 0.4,
        roughness: 0.1,
        metalness: 0,
    });
    const windowPane = new THREE.Mesh(new THREE.PlaneGeometry(windowW, windowH), windowMat);
    windowPane.rotation.y = -Math.PI / 2;
    windowPane.position.set(ROOM_WIDTH / 2 - 0.01, ROOM_HEIGHT * 0.58, 0);
    group.add(windowPane);

    // Thin frame around the window (decorative)
    const frameMat = new THREE.MeshStandardMaterial({ color: isDayMode ? 0xffffff : 0x3a3530, roughness: 0.8 });
    const frameThickness = 0.06;
    const frameDepth = 0.04;
    const frameBarGeoH = new THREE.BoxGeometry(windowW + frameThickness * 2, frameThickness, frameDepth);
    const frameBarGeoV = new THREE.BoxGeometry(frameThickness, windowH + frameThickness * 2, frameDepth);

    const topBar = new THREE.Mesh(frameBarGeoH, frameMat);
    topBar.rotation.y = -Math.PI / 2;
    topBar.position.set(ROOM_WIDTH / 2 - 0.01, ROOM_HEIGHT * 0.58 + windowH / 2, 0);
    group.add(topBar);

    const bottomBar = new THREE.Mesh(frameBarGeoH, frameMat.clone());
    bottomBar.rotation.y = -Math.PI / 2;
    bottomBar.position.set(ROOM_WIDTH / 2 - 0.01, ROOM_HEIGHT * 0.58 - windowH / 2, 0);
    group.add(bottomBar);

    const frontBar = new THREE.Mesh(frameBarGeoV, frameMat.clone());
    frontBar.rotation.y = -Math.PI / 2;
    frontBar.position.set(ROOM_WIDTH / 2 - 0.01, ROOM_HEIGHT * 0.58, windowW / 2);
    group.add(frontBar);

    const backBar = new THREE.Mesh(frameBarGeoV, frameMat.clone());
    backBar.rotation.y = -Math.PI / 2;
    backBar.position.set(ROOM_WIDTH / 2 - 0.01, ROOM_HEIGHT * 0.58, -windowW / 2);
    group.add(backBar);

    scene.add(group);

    // Soft light source coming through the window — only meaningfully
    // visible in day mode, mimics daylight spilling into the room.
    if (isDayMode) {
        const windowLight = new THREE.RectAreaLight(0xffffff, 2.2, windowH, windowW);
        windowLight.position.set(ROOM_WIDTH / 2 - 0.1, ROOM_HEIGHT * 0.58, 0);
        windowLight.rotation.y = Math.PI / 2;
        scene.add(windowLight);
    }

    return group;
}

function ModelViewer({ glbUrl, isDayMode }: ModelViewerProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const animFrameRef = useRef<number>(0);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    // Rebuild scene when URL or day/night changes
    useEffect(() => {
        if (!mountRef.current) return;
        setLoading(true);
        setLoadError(null);

        const mount = mountRef.current;
        const W = mount.clientWidth;
        const H = mount.clientHeight;

        // Scene
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(isDayMode ? "#F5F0E8" : "#1A1814");

        // Lighting
        if (isDayMode) {
            const ambient = new THREE.AmbientLight(0xfff8ee, 1.0);
            const sun = new THREE.DirectionalLight(0xffeedd, 1.8);
            sun.position.set(5, 10, 7);
            sun.castShadow = true;
            scene.add(ambient, sun);
            scene.add(new THREE.HemisphereLight(0xc8d8f0, 0xb0945a, 0.5));
        } else {
            const ambient = new THREE.AmbientLight(0x2a2028, 0.7);
            const warm1 = new THREE.PointLight(0xffa060, 2.4, 10);
            warm1.position.set(1, 2.2, 1);
            const warm2 = new THREE.PointLight(0xff8844, 1.6, 7);
            warm2.position.set(-1.5, 1.8, -1);
            scene.add(ambient, warm1, warm2);
        }

        // Procedural room shell (floor, ceiling, walls, window) — replaces
        // the bare grid floor so the scene reads as a room, not just an
        // object floating on a plane.
        buildRoomShell(scene, isDayMode);

        // Camera — positioned inside the room near the open front, looking
        // toward the back wall, rather than framed tightly on the model.
        const camera = new THREE.PerspectiveCamera(55, W / H, 0.01, 1000);
        camera.position.set(
            ROOM_WIDTH * 0.15,
            ROOM_HEIGHT * 0.62,
            ROOM_DEPTH * 0.55
        );

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(W, H);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = isDayMode
            ? THREE.ACESFilmicToneMapping
            : THREE.ReinhardToneMapping;
        renderer.toneMappingExposure = isDayMode ? 1.1 : 0.8;
        mount.appendChild(renderer.domElement);

        // Controls — bounded so the camera can orbit within the room rather
        // than fly outside the walls.
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 0.6;
        controls.maxDistance = Math.sqrt(ROOM_WIDTH ** 2 + ROOM_DEPTH ** 2) * 0.95;
        controls.maxPolarAngle = Math.PI / 1.95;
        controls.target.set(0, ROOM_HEIGHT * 0.35, -ROOM_DEPTH * 0.1);
        controls.update();

        // Load GLB furniture model (with embedded textures from Hi3D)
        const loader = new GLTFLoader();
        loader.load(
            glbUrl,
            (gltf) => {
                const model = gltf.scene;

                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                // Scale relative to the room, not the viewport: match the
                // model's largest horizontal footprint dimension to a
                // realistic real-world size, since Hi3D returns arbitrary
                // model-space units.
                const maxHorizontal = Math.max(size.x, size.z) || 1;
                const scale = FURNITURE_TARGET_SIZE / maxHorizontal;

                model.scale.setScalar(scale);
                model.position.x -= center.x * scale;
                model.position.z -= center.z * scale;
                model.position.y -= box.min.y * scale; // sit flush on the floor

                // Push the model back against the back wall, leaving a
                // small gap, rather than centering it in the middle of
                // the room.
                const scaledDepth = size.z * scale;
                model.position.z = -ROOM_DEPTH / 2 + scaledDepth / 2 + 0.15;

                model.traverse((child) => {
                    const mesh = child as THREE.Mesh;
                    if (mesh.isMesh) {
                        mesh.castShadow = true;
                        mesh.receiveShadow = true;
                        // Ensure textures (baked by Hi3D) render with correct color space
                        const mat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[];
                        const mats = Array.isArray(mat) ? mat : [mat];
                        mats.forEach((m) => {
                            if (m?.map) m.map.colorSpace = THREE.SRGBColorSpace;
                            if (m) m.needsUpdate = true;
                        });
                    }
                });

                scene.add(model);
                setLoading(false);
            },
            undefined,
            (err) => {
                console.error("[ModelViewer] GLB load error:", err);
                setLoadError("Failed to load 3D model. The URL may have expired.");
                setLoading(false);
            }
        );

        const animate = () => {
            animFrameRef.current = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const onResize = () => {
            if (!mount) return;
            const w = mount.clientWidth;
            const h = mount.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        return () => {
            cancelAnimationFrame(animFrameRef.current);
            window.removeEventListener("resize", onResize);
            controls.dispose();
            renderer.dispose();
            scene.traverse((obj) => {
                const mesh = obj as THREE.Mesh;
                if (mesh.isMesh) {
                    mesh.geometry?.dispose();
                    const mat = mesh.material as THREE.Material | THREE.Material[];
                    (Array.isArray(mat) ? mat : [mat]).forEach((m) => m?.dispose());
                }
            });
            if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        };
    }, [glbUrl, isDayMode]);

    return (
        <div className="relative w-full h-full">
            <div ref={mountRef} className="w-full h-full rounded-2xl overflow-hidden" />
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1A1814]/80 rounded-2xl gap-3">
                    <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin" />
                    <span className="text-[#C5A880] font-mono text-xs uppercase tracking-widest">Loading 3D Model…</span>
                </div>
            )}
            {loadError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1A1814]/90 rounded-2xl gap-3 p-6 text-center">
                    <AlertTriangle className="w-8 h-8 text-amber-400" />
                    <p className="text-amber-300 font-mono text-xs">{loadError}</p>
                    <p className="text-stone-500 font-mono text-[10px]">Hi3D model URLs expire after 1 hour. Re-generate to get a fresh link.</p>
                </div>
            )}
            {!loading && !loadError && (
                <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-black/60 backdrop-blur px-3 py-1.5 rounded-full">
                    <span className="text-[9px] font-mono text-stone-400 uppercase tracking-wider flex items-center gap-1">
                        <RotateCcw className="w-2.5 h-2.5" /> Drag to rotate
                    </span>
                    <span className="text-stone-600">·</span>
                    <span className="text-[9px] font-mono text-stone-400 uppercase tracking-wider flex items-center gap-1">
                        <ZoomIn className="w-2.5 h-2.5" /> Scroll to zoom
                    </span>
                </div>
            )}
        </div>
    );
}

// ── Generation Progress Panel ────────────────────────────────────────────────

interface GenerationPanelProps {
    modelState: Hi3DModelState;
    roomName: string;
    hasSourceImage: boolean;
    onGenerate: () => void;
    onRetry: () => void;
    elapsed: number;
}

function GenerationPanel({
    modelState, roomName, hasSourceImage, onGenerate, onRetry, elapsed,
}: GenerationPanelProps) {
    const { stage, message, error } = modelState;
    const progress = STAGE_PROGRESS[stage];

    if (stage === "idle") {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-5 py-6 text-center">
                <div className="w-20 h-20 rounded-2xl bg-[#FAF6EE] border border-[#E9DCC9] flex items-center justify-center">
                    <Box className="w-9 h-9 text-[#C5A880]" />
                </div>
                <div>
                    <p className="font-serif text-base text-[#3D3A36] tracking-wide">Generate 3D Model — {roomName}</p>
                    <p className="text-[10px] text-[#9A938A] font-mono mt-1 max-w-[220px] mx-auto leading-relaxed">
                        {hasSourceImage
                            ? `Uses this room's AI render to build a textured 3D model.`
                            : `Generate this room's interior render first (Room Design step) before creating its 3D model.`}
                    </p>
                </div>
                <button
                    onClick={onGenerate}
                    disabled={!hasSourceImage}
                    className="px-6 py-2.5 bg-[#C5A880] hover:bg-[#3D3A36] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2 transition-colors shadow"
                >
                    <Box className="w-3.5 h-3.5" />
                    <span>Generate 3D Model</span>
                </button>
            </div>
        );
    }

    if (stage === "failed") {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4 py-6 text-center px-3">
                <AlertTriangle className="w-10 h-10 text-red-400" />
                <div>
                    <p className="font-mono text-xs text-red-500 font-bold uppercase tracking-widest">Generation Failed</p>
                    <p className="text-[10px] text-stone-500 font-mono mt-1 leading-relaxed">{error}</p>
                </div>
                <button
                    onClick={onRetry}
                    className="px-5 py-2 bg-[#C5A880] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors"
                >
                    <RefreshCw className="w-3 h-3" /> Retry
                </button>
            </div>
        );
    }

    // Running state
    return (
        <div className="flex flex-col items-center justify-center h-full gap-5 py-6 text-center">
            <div className="relative w-28 h-28">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" stroke="#FAF0E4" strokeWidth="5" fill="transparent" />
                    <circle
                        cx="50" cy="50" r="42" stroke="#C5A880" strokeWidth="5" fill="transparent"
                        strokeDasharray={264} strokeDashoffset={264 - (264 * progress) / 100}
                        className="transition-all duration-700"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {stage === "processing" ? (
                        <Loader2 className="w-6 h-6 text-[#C5A880] animate-spin" />
                    ) : (
                        <>
                            <span className="text-xl font-bold font-mono text-[#3D3A36]">{progress}%</span>
                            <span className="text-[8px] font-mono text-[#9A938A] uppercase tracking-widest">Progress</span>
                        </>
                    )}
                </div>
            </div>

            <div>
                <p className="text-xs font-mono text-[#3D3A36] font-bold tracking-wider">{message}</p>
                <p className="text-[10px] font-mono text-[#9A938A] mt-1">
                    {elapsed > 0 ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s elapsed` : "Starting…"}
                </p>
            </div>

            <div className="flex flex-col gap-1.5 w-full px-2">
                {(["auth", "submit", "queueing", "processing", "success"] as Hi3DGenerationStage[]).map((s) => {
                    const stageProgress = STAGE_PROGRESS[s];
                    const isDone = progress > stageProgress;
                    const isCurrent = stage === s;
                    return (
                        <div key={s} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${isCurrent ? "bg-[#FAF6EE] border border-[#C5A880]/40 text-[#3D3A36]"
                            : isDone ? "text-emerald-600"
                                : "text-stone-400"
                            }`}>
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isCurrent ? "bg-[#C5A880] animate-pulse"
                                : isDone ? "bg-emerald-500"
                                    : "bg-stone-300"
                                }`} />
                            <span className="uppercase tracking-wider">{STAGE_LABELS[s]}</span>
                        </div>
                    );
                })}
            </div>

            <p className="text-[9px] font-mono text-[#9A938A] px-2 leading-relaxed">
                Generation usually takes 1–3 minutes — there's no hard cutoff, so it'll keep
                running even if a room is taking longer.
            </p>
        </div>
    );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function WalkthroughStep({
    currentRoomImg, isPlayingWalkthrough, setIsPlayingWalkthrough,
    isDayMode, setIsDayMode, walkthroughProgress, setWalkthroughProgress,
    allRooms, selectedRoomId, setSelectedRoomId, onContinue,
    generatedImages, room3DModels, onGenerate3D, onCancel3D,
}: WalkthroughStepProps) {
    const activeRoom = allRooms.find(r => r.id === selectedRoomId);
    const activeRoomName = activeRoom?.name ?? selectedRoomId;

    // Tab: "2d" = classic image walkthrough | "3d" = Hi3D model viewer
    const [activeTab, setActiveTab] = useState<"2d" | "3d">("2d");

    const modelState = room3DModels[selectedRoomId] ?? IDLE_STATE;
    const hasSourceImage = !!(generatedImages[selectedRoomId]?.day || generatedImages[selectedRoomId]?.night);

    const elapsed = useElapsedTimer(
        !["idle", "success", "failed"].includes(modelState.stage),
        modelState.startedAt
    );

    // Auto-switch to 3D tab once this room's model finishes
    useEffect(() => {
        if (modelState.stage === "success" && modelState.modelUrl) {
            setActiveTab("3d");
        }
    }, [modelState.stage, modelState.modelUrl, selectedRoomId]);

    const handleGenerate = () => onGenerate3D(selectedRoomId);
    const handleRetry = () => onGenerate3D(selectedRoomId);
    const handleCancel = () => onCancel3D?.(selectedRoomId);

    const isGenerating = !["idle", "success", "failed"].includes(modelState.stage);
    const has3DModel = modelState.stage === "success" && !!modelState.modelUrl;

    return (
        <motion.div
            key="step-walkthrough"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
        >
            {/* Header */}
            <div className="text-center max-w-xl mx-auto space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A880] font-bold px-2 py-0.5 bg-[#FAF6EE] border border-[#E9DCC9]/50 rounded-full">
                    Step 06 • Interactive Flythrough
                </span>
                <h2 className="font-serif text-2xl uppercase tracking-wider text-[#3D3A36]">
                    3D Cinematic Walkthrough
                </h2>
                <p className="text-xs text-[#9A938A]">
                    Each room gets its own 3D model, generated from that room's AI render. Select a room below, then switch to the 3D tab.
                </p>
            </div>

            {/* Tab switcher */}
            <div className="flex justify-center">
                <div className="flex bg-[#FAF6EE] border border-[#E9DCC9] rounded-xl p-1 gap-1 font-mono text-[10px]">
                    <button
                        onClick={() => setActiveTab("2d")}
                        className={`px-4 py-2 rounded-lg uppercase tracking-widest font-bold transition-all ${activeTab === "2d"
                            ? "bg-white text-[#3D3A36] shadow-sm border border-[#E9DCC9]"
                            : "text-[#9A938A] hover:text-[#3D3A36]"
                            }`}
                    >
                        <span className="flex items-center gap-1.5"><Camera className="w-3 h-3" /> 2D Flythrough</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("3d")}
                        className={`px-4 py-2 rounded-lg uppercase tracking-widest font-bold transition-all flex items-center gap-1.5 ${activeTab === "3d"
                            ? "bg-white text-[#3D3A36] shadow-sm border border-[#E9DCC9]"
                            : "text-[#9A938A] hover:text-[#3D3A36]"
                            }`}
                    >
                        <Box className="w-3 h-3" /> 3D Model
                        {has3DModel && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        )}
                    </button>
                </div>
            </div>

            {/* Room selector strip — drives BOTH tabs */}
            <div className="flex overflow-x-auto pb-1 gap-2 scrollbar-none justify-center">
                {allRooms.map((room, i) => {
                    const m = room3DModels[room.id];
                    const ready = m?.stage === "success" && !!m.modelUrl;
                    const busy = m && !["idle", "success", "failed"].includes(m.stage);
                    const isSel = selectedRoomId === room.id;
                    return (
                        <button key={room.id} onClick={() => setSelectedRoomId(room.id)}
                            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border text-[11px] font-medium transition-all ${isSel ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
                                : "bg-white border-[#EBE6DD] text-stone-500 hover:border-[#C5A880] hover:text-[#3D3A36]"
                                }`}>
                            {busy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ready ? "bg-emerald-400" : "bg-stone-300"}`} />
                            )}
                            <span>{i + 1}. {room.name}</span>
                        </button>
                    );
                })}
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pt-2">

                {/* ── Left: Main viewer ─────────────────────────────────────────────── */}
                <div className="lg:col-span-8 bg-white border border-[#EBE6DD] p-5 rounded-3xl flex flex-col shadow-sm">

                    <AnimatePresence mode="wait">
                        {activeTab === "2d" ? (
                            <motion.div
                                key="tab-2d"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col gap-4 flex-1"
                            >
                                {/* Classic image walkthrough */}
                                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-stone-200">
                                    <img
                                        src={currentRoomImg}
                                        alt="Walkthrough"
                                        className={`w-full h-full object-cover transition-all duration-[2000ms] linear ${isPlayingWalkthrough ? "scale-110 translate-y-3" : "scale-100"
                                            }`}
                                        style={{
                                            filter: isDayMode
                                                ? "none"
                                                : "brightness(0.6) contrast(1.1) sepia(0.25)",
                                        }}
                                    />
                                    {/* Top HUD */}
                                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                                        <span className="bg-black/75 backdrop-blur-md text-[#E9DCC9] border border-stone-700/60 font-mono text-[9.5px] uppercase px-3 py-1.5 rounded-full tracking-wider">
                                            Walk Speed: 1.0x • Node:{" "}
                                            <span className="text-white font-bold">{activeRoomName.toUpperCase()}</span>
                                        </span>
                                        <div className="flex bg-black/80 backdrop-blur border border-stone-700/60 p-1 rounded-full text-[9px] font-mono">
                                            <button
                                                onClick={() => setIsDayMode(true)}
                                                className={`px-3 py-1 rounded-full flex items-center gap-1 ${isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}
                                            >
                                                <Sun className="w-3 h-3" /><span>Day</span>
                                            </button>
                                            <button
                                                onClick={() => setIsDayMode(false)}
                                                className={`px-3 py-1 rounded-full flex items-center gap-1 ${!isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}
                                            >
                                                <Moon className="w-3 h-3" /><span>Night</span>
                                            </button>
                                        </div>
                                    </div>
                                    {/* Progress bar */}
                                    <div className="absolute bottom-4 left-4 right-4 bg-black/75 backdrop-blur border border-[#E9DCC9]/15 p-4 rounded-xl text-[10px] font-mono text-stone-300">
                                        <div className="flex justify-between items-center mb-1">
                                            <span>Camera Flight path progress</span>
                                            <span>{walkthroughProgress}%</span>
                                        </div>
                                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#C5A880] rounded-full transition-all"
                                                style={{ width: `${walkthroughProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                                    <button
                                        onClick={() => setIsPlayingWalkthrough(!isPlayingWalkthrough)}
                                        className="px-6 py-2.5 bg-[#C5A880] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors shadow"
                                    >
                                        {isPlayingWalkthrough ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        <span>{isPlayingWalkthrough ? "Pause" : "Start Cinematic Flytour"}</span>
                                    </button>
                                    <button
                                        onClick={() => { setWalkthroughProgress(0); setIsPlayingWalkthrough(false); }}
                                        className="px-4 py-2 border border-stone-200 hover:bg-stone-50 rounded-xl text-xs font-mono font-semibold tracking-wider text-[#7B746C] uppercase transition-colors"
                                    >
                                        Reset
                                    </button>
                                    {/* Nudge to 3D */}
                                    {!has3DModel && hasSourceImage && (
                                        <button
                                            onClick={() => setActiveTab("3d")}
                                            className="ml-auto text-[10px] font-mono text-[#C5A880] hover:text-[#3D3A36] flex items-center gap-1 transition-colors"
                                        >
                                            <Box className="w-3 h-3" /> Generate 3D Model <ChevronRight className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>

                        ) : (
                            <motion.div
                                key="tab-3d"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col gap-4 flex-1"
                            >
                                {/* 3D viewer or generation pending — keyed by selectedRoomId so switching rooms swaps the model cleanly */}
                                <div className="relative rounded-2xl overflow-hidden bg-[#1A1814] border border-stone-800"
                                    style={{ minHeight: "340px", height: "100%", flex: 1 }}>

                                    {has3DModel && modelState.modelUrl ? (
                                        <ModelViewer key={selectedRoomId} glbUrl={modelState.modelUrl} isDayMode={isDayMode} />
                                    ) : (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-6">
                                            {isGenerating ? (
                                                <>
                                                    <Loader2 className="w-10 h-10 text-[#C5A880] animate-spin" />
                                                    <div>
                                                        <p className="font-mono text-xs text-[#C5A880] uppercase tracking-widest font-bold">{STAGE_LABELS[modelState.stage]}</p>
                                                        <p className="text-[10px] text-stone-500 font-mono mt-1">
                                                            {elapsed > 0 ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s` : "Starting…"}
                                                        </p>
                                                    </div>
                                                    <div className="w-48 h-1 bg-stone-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-[#C5A880] rounded-full transition-all duration-700"
                                                            style={{ width: `${STAGE_PROGRESS[modelState.stage]}%` }}
                                                        />
                                                    </div>
                                                    {onCancel3D && (
                                                        <button
                                                            onClick={handleCancel}
                                                            className="text-[9px] font-mono text-stone-500 hover:text-stone-300 uppercase tracking-widest underline"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    <Box className="w-12 h-12 text-stone-700" />
                                                    <p className="font-mono text-xs text-stone-600 uppercase tracking-widest">
                                                        {activeRoomName} — No 3D Model Yet
                                                    </p>
                                                    <p className="text-[10px] text-stone-600 font-mono max-w-xs leading-relaxed">
                                                        Use the panel on the right to generate this room as a 3D model.
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {/* Day/Night overlay for 3D mode */}
                                    {has3DModel && (
                                        <div className="absolute top-4 right-4 flex bg-black/80 backdrop-blur border border-stone-700/60 p-1 rounded-full text-[9px] font-mono">
                                            <button
                                                onClick={() => setIsDayMode(true)}
                                                className={`px-3 py-1 rounded-full flex items-center gap-1 transition-colors ${isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}
                                            >
                                                <Sun className="w-3 h-3" /><span>Day</span>
                                            </button>
                                            <button
                                                onClick={() => setIsDayMode(false)}
                                                className={`px-3 py-1 rounded-full flex items-center gap-1 transition-colors ${!isDayMode ? "bg-[#C5A880] text-white" : "text-stone-400"}`}
                                            >
                                                <Moon className="w-3 h-3" /><span>Night</span>
                                            </button>
                                        </div>
                                    )}

                                    {/* Success badge */}
                                    {has3DModel && (
                                        <div className="absolute top-4 left-4 bg-emerald-900/80 backdrop-blur border border-emerald-700/50 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-bold">{activeRoomName} — 3D Ready</span>
                                        </div>
                                    )}
                                </div>

                                {/* Download + re-generate row */}
                                {has3DModel && modelState.modelUrl && (
                                    <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                                        <a
                                            href={modelState.modelUrl}
                                            download={`${selectedRoomId}-3d.glb`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-5 py-2 bg-[#C5A880] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors shadow"
                                        >
                                            <Download className="w-3.5 h-3.5" /> Download GLB
                                        </a>
                                        <button
                                            onClick={handleRetry}
                                            className="px-4 py-2 border border-stone-200 hover:bg-stone-50 rounded-xl text-xs font-mono font-semibold tracking-wider text-[#7B746C] uppercase transition-colors flex items-center gap-1.5"
                                        >
                                            <RefreshCw className="w-3 h-3" /> Re-Generate
                                        </button>
                                        <span className="ml-auto text-[9px] font-mono text-stone-400 flex items-center gap-1">
                                            <Maximize2 className="w-3 h-3" /> Interactive 3D · Drag · Scroll
                                        </span>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── Right: Side panel ─────────────────────────────────────────────── */}
                <div className="lg:col-span-4 flex flex-col gap-4">

                    {/* 3D Generation panel (shown when on 3D tab and this room's model isn't ready) */}
                    {activeTab === "3d" && !has3DModel && (
                        <div className="bg-white border border-[#EBE6DD] px-5 pb-5 pt-4 rounded-3xl shadow-sm flex-1 min-h-[280px]">
                            <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold mb-1 block">
                                Hi3D Generation — {activeRoomName}
                            </span>
                            <GenerationPanel
                                modelState={modelState}
                                roomName={activeRoomName}
                                hasSourceImage={hasSourceImage}
                                onGenerate={handleGenerate}
                                onRetry={handleRetry}
                                elapsed={elapsed}
                            />
                        </div>
                    )}

                    {/* Waypoints panel (always visible on 2D, or when model is ready) */}
                    {(activeTab === "2d" || has3DModel) && (
                        <div className="bg-white border border-[#EBE6DD] p-6 rounded-3xl flex flex-col shadow-sm flex-1">
                            <span className="text-[10px] font-mono text-[#C5A880] uppercase tracking-widest font-bold mb-3 block">
                                {activeTab === "3d" ? "Room Nodes" : "Flythrough Waypoints"}
                            </span>
                            <div className="space-y-2 font-mono text-xs flex-grow">
                                {allRooms.map(room => {
                                    const m = room3DModels[room.id];
                                    const ready = m?.stage === "success" && !!m.modelUrl;
                                    return (
                                        <button
                                            key={room.id}
                                            onClick={() => setSelectedRoomId(room.id)}
                                            className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${selectedRoomId === room.id
                                                ? "border-[#C5A880] bg-[#FAF6EE] text-[#3D3A36] font-bold"
                                                : "border-[#EBE6DD]/60 hover:bg-[#FAF8F5] text-stone-500"
                                                }`}
                                        >
                                            <span className="uppercase tracking-wider truncate">{room.name}</span>
                                            {activeTab === "3d" ? (
                                                <Box className={`w-4 h-4 flex-shrink-0 ${ready ? "text-emerald-500" : "text-[#C5A880]"}`} />
                                            ) : (
                                                <Camera className="w-4 h-4 text-[#C5A880] flex-shrink-0" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* If 3D ready + on 3D tab, show re-generate small button */}
                            {activeTab === "3d" && has3DModel && (
                                <button
                                    onClick={handleRetry}
                                    className="mt-4 w-full py-2 border border-[#E9DCC9] hover:bg-[#FAF6EE] rounded-xl text-[10px] font-mono text-[#9A938A] uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors"
                                >
                                    <RefreshCw className="w-3 h-3" /> Re-Generate 3D Model
                                </button>
                            )}

                            <button
                                onClick={onContinue}
                                className="w-full mt-4 py-3 bg-[#C5A880] hover:bg-[#3D3A36] text-white text-xs font-mono font-bold tracking-widest uppercase transition-all rounded-xl flex items-center justify-center gap-1 shadow-sm"
                            >
                                <span>Examine Cost Billings</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}

                    {/* 3D ready: compact generation summary */}
                    {activeTab === "3d" && has3DModel && (
                        <div className="bg-[#FAF6EE] border border-[#E9DCC9] px-5 py-4 rounded-2xl">
                            <p className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold mb-2">Model Info</p>
                            <div className="space-y-1.5 font-mono text-[10px] text-stone-600">
                                <div className="flex justify-between">
                                    <span>Room</span>
                                    <span className="text-[#3D3A36] font-bold">{activeRoomName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Model</span>
                                    <span className="text-[#3D3A36] font-bold">hitem3dv2.0</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Resolution</span>
                                    <span className="text-[#3D3A36] font-bold">1536³</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Format</span>
                                    <span className="text-[#3D3A36] font-bold">GLB (textured)</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Task ID</span>
                                    <span className="text-[#3D3A36] font-bold truncate max-w-[120px]" title={modelState.taskId ?? ""}>
                                        {modelState.taskId?.slice(0, 12)}…
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}