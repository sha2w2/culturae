import { useState, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Home, ChevronDown, Dices, RefreshCw } from "lucide-react";
import { SweetIcon, SavoryIcon } from "../components/ThemeIcons";
import { CulturalChordVisualizer } from "../components/CulturalChordVisualizer";
import {
  SAVORY_CATEGORIES,
  SWEET_CATEGORIES,
  SAVORY_DATA,
  SWEET_DATA,
  getSavoryRegions,
  getSweetRegions,
  type PlateCategory,
  type SweetCategory,
} from "../data/plateData";
import {
  buildFusionName,
  buildFusionDescription,
} from "../data/fusionData";
import {
  saveUserFusion,
  plateRegionToAtlasId,
  extractRegionsFromSelections,
  type UserFusion,
} from "../utils/userData";
import { playClick, playReveal, playSuccess, playTick } from "../utils/sounds";
import { useLivingEcosystem } from "../components/LivingEcosystemProvider";
import { getStorageItem, setStorageItem } from "../utils/localStorage";

type FusionMode = "culinary" | "music";
type PathChoice = "sweet" | "savory" | null;
type FusionStep = "choose" | "build" | "done" | "chord";

// ─── Ornate SVG Divider ───
const OrnateDivider = () => (
  <svg
    viewBox="0 0 400 30"
    className="w-64 sm:w-80 h-auto mx-auto"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Center diamond */}
    <path
      d="M200 4 L208 15 L200 26 L192 15 Z"
      fill="var(--culturae-gold-light)"
      opacity="0.5"
    />
    {/* Inner diamond */}
    <path
      d="M200 8 L205 15 L200 22 L195 15 Z"
      fill="var(--culturae-gold-light)"
      opacity="0.3"
    />
    {/* Left flourish */}
    <path
      d="M185 15 C170 15, 160 8, 140 10 C120 12, 110 15, 80 15"
      stroke="var(--culturae-gold-light)"
      strokeWidth="1"
      opacity="0.4"
    />
    <path
      d="M185 15 C170 15, 160 22, 140 20 C120 18, 110 15, 80 15"
      stroke="var(--culturae-gold-light)"
      strokeWidth="1"
      opacity="0.4"
    />
    {/* Left end curl */}
    <circle cx="78" cy="15" r="2.5" fill="var(--culturae-gold-light)" opacity="0.35" />
    <path
      d="M80 15 C70 10, 55 8, 40 12"
      stroke="var(--culturae-gold-light)"
      strokeWidth="0.8"
      opacity="0.25"
    />
    <path
      d="M80 15 C70 20, 55 22, 40 18"
      stroke="var(--culturae-gold-light)"
      strokeWidth="0.8"
      opacity="0.25"
    />
    {/* Right flourish */}
    <path
      d="M215 15 C230 15, 240 8, 260 10 C280 12, 290 15, 320 15"
      stroke="var(--culturae-gold-light)"
      strokeWidth="1"
      opacity="0.4"
    />
    <path
      d="M215 15 C230 15, 240 22, 260 20 C280 18, 290 15, 320 15"
      stroke="var(--culturae-gold-light)"
      strokeWidth="1"
      opacity="0.4"
    />
    {/* Right end curl */}
    <circle cx="322" cy="15" r="2.5" fill="var(--culturae-gold-light)" opacity="0.35" />
    <path
      d="M320 15 C330 10, 345 8, 360 12"
      stroke="var(--culturae-gold-light)"
      strokeWidth="0.8"
      opacity="0.25"
    />
    <path
      d="M320 15 C330 20, 345 22, 360 18"
      stroke="var(--culturae-gold-light)"
      strokeWidth="0.8"
      opacity="0.25"
    />
    {/* Accent dots */}
    <circle cx="150" cy="12" r="1.2" fill="var(--culturae-gold-light)" opacity="0.3" />
    <circle cx="250" cy="12" r="1.2" fill="var(--culturae-gold-light)" opacity="0.3" />
    <circle cx="150" cy="18" r="1.2" fill="var(--culturae-gold-light)" opacity="0.3" />
    <circle cx="250" cy="18" r="1.2" fill="var(--culturae-gold-light)" opacity="0.3" />
  </svg>
);

export function FusionLab() {
  const navigate = useNavigate();
  const {
    triggerShatter, pulseLedger, panToRegion, panToRegions,
    addLiveEntry, setMapOpacity, setCameraZoom,
  } = useLivingEcosystem();
  const [isExiting, setIsExiting] = useState(false);
  const [mode, setMode] = useState<FusionMode>("culinary");

  // "Get Familiar" explainer modal state
  const [showExplainer, setShowExplainer] = useState(false);

  // Culinary state
  const [pathChoice, setPathChoice] = useState<PathChoice>(null);
  const [fusionStep, setFusionStep] = useState<FusionStep>("choose");
  const [plateName, setPlateName] = useState("");

  // Cultural Chord state — stores posted fusion data for the chord visualization step
  const [chordFusionName, setChordFusionName] = useState("");
  const [chordRegionIds, setChordRegionIds] = useState<string[]>([]);

  // Savory selections
  const [savoryChecked, setSavoryChecked] = useState<Record<string, boolean>>({});
  const [savorySelections, setSavorySelections] = useState<Record<string, string>>({});
  const [savoryFilters, setSavoryFilters] = useState<Record<string, string>>({});

  // Sweet selections
  const [sweetChecked, setSweetChecked] = useState<Record<string, boolean>>({});
  const [sweetSelections, setSweetSelections] = useState<Record<string, string>>({});
  const [sweetFilters, setSweetFilters] = useState<Record<string, string>>({});

  // Generative naming state (Prompt 6)
  const [nameTemplateIndex, setNameTemplateIndex] = useState(0);

  // Post-fusion guided journey (Prompt 4)
  const [showJourneyBanner, setShowJourneyBanner] = useState(false);

  const pendingPath = useRef<string | null>(null);

  const handleNavigate = (path: string) => {
    pendingPath.current = path;
    setIsExiting(true);
  };

  const handleExitComplete = () => {
    if (pendingPath.current) {
      navigate(pendingPath.current);
      pendingPath.current = null;
    }
  };

  const savoryRegions = useMemo(() => getSavoryRegions(), []);
  const sweetRegions = useMemo(() => getSweetRegions(), []);

  const selectedCount = useMemo(() => {
    if (pathChoice === "savory") {
      return Object.entries(savoryChecked).filter(
        ([key, checked]) => checked && savorySelections[key]
      ).length;
    }
    if (pathChoice === "sweet") {
      return Object.entries(sweetChecked).filter(
        ([key, checked]) => checked && sweetSelections[key]
      ).length;
    }
    return 0;
  }, [pathChoice, savoryChecked, savorySelections, sweetChecked, sweetSelections]);

  const canFinish = selectedCount >= 2;

  const plateSummary = useMemo(() => {
    const items: { category: string; subtitle: string; item: string }[] = [];
    if (pathChoice === "savory") {
      SAVORY_CATEGORIES.forEach(({ key, label, subtitle }) => {
        if (savoryChecked[key] && savorySelections[key]) {
          items.push({ category: label, subtitle, item: savorySelections[key] });
        }
      });
    } else if (pathChoice === "sweet") {
      SWEET_CATEGORIES.forEach(({ key, label, subtitle }) => {
        if (sweetChecked[key] && sweetSelections[key]) {
          items.push({ category: label, subtitle, item: sweetSelections[key] });
        }
      });
    }
    return items;
  }, [pathChoice, savoryChecked, savorySelections, sweetChecked, sweetSelections]);

  // Auto-generate fusion name from regions (Prompt 6)
  const generatedName = useMemo(() => {
    if (!pathChoice || selectedCount < 2) return '';
    const selections = pathChoice === "savory" ? savorySelections : sweetSelections;
    const dataSource = pathChoice === "savory"
      ? (SAVORY_DATA as unknown as Record<string, { region: string; item: string }[]>)
      : (SWEET_DATA as unknown as Record<string, { region: string; item: string }[]>);
    const regions = extractRegionsFromSelections(selections, dataSource);
    return buildFusionName(regions, pathChoice, nameTemplateIndex);
  }, [pathChoice, selectedCount, savorySelections, sweetSelections, nameTemplateIndex]);

  const handlePostToGallery = () => {
    playSuccess();
    const selections = pathChoice === "savory" ? savorySelections : sweetSelections;
    const dataSource = pathChoice === "savory"
      ? (SAVORY_DATA as unknown as Record<string, { region: string; item: string }[]>)
      : (SWEET_DATA as unknown as Record<string, { region: string; item: string }[]>);

    const regions = extractRegionsFromSelections(selections, dataSource);
    const atlasRegionIds = regions
      .map((r) => plateRegionToAtlasId(r))
      .filter(Boolean) as string[];

    const fusionName = plateName.trim() || generatedName;

    const fusion: UserFusion = {
      id: `user-${Date.now()}`,
      type: "culinary",
      name: fusionName,
      description: buildFusionDescription(
        plateSummary.map((s) => ({ category: s.category, item: s.item })),
        pathChoice as "sweet" | "savory"
      ),
      elements: plateSummary.map((s) => s.item),
      path: pathChoice as "sweet" | "savory",
      regions,
      atlasRegionIds,
      ratings: { ewww: 0, risky: 0, intriguing: 0, inspired: 0, revolutionary: 0 },
      forgeCount: 1,
      createdAt: new Date().toISOString(),
    };
    saveUserFusion(fusion);
    
    // Notify Scholar's Ledger of new data
    window.dispatchEvent(new CustomEvent("culturae-data-update"));
    pulseLedger();

    // Store chord data and transition to chord visualization step
    setChordFusionName(fusionName);
    setChordRegionIds(atlasRegionIds);
    setFusionStep("chord");

    // Show guided journey banner on first fusion (Prompt 4)
    const fusionJourneyShown = getStorageItem<boolean>("culturae_fusion_journey_shown", false);
    if (!fusionJourneyShown) {
      setShowJourneyBanner(true);
      setStorageItem("culturae_fusion_journey_shown", true);
    }
  };

  // Called when the Cultural Chord playback finishes — triggers navigation with shatter/pan
  const handleChordComplete = useCallback(() => {
    playReveal();
    const regionIds = chordRegionIds;

    if (regionIds.length >= 2) {
      triggerShatter(regionIds, () => {
        navigate("/gallery");
      });
    } else if (regionIds.length === 1) {
      panToRegions(regionIds);
      // Navigate after pan completes via exit animation
      pendingPath.current = "/gallery";
      setIsExiting(true);
    } else {
      pendingPath.current = "/gallery";
      setIsExiting(true);
    }
  }, [chordRegionIds, triggerShatter, panToRegions, navigate]);

  const resetCulinary = () => {
    setPathChoice(null);
    setFusionStep("choose");
    setPlateName("");
    setSavoryChecked({});
    setSavorySelections({});
    setSavoryFilters({});
    setSweetChecked({});
    setSweetSelections({});
    setSweetFilters({});
  };

  /** Random Plate Generator — picks 3-5 random categories and a random item from each */
  const generateRandomPlate = () => {
    playReveal();
    const categories = pathChoice === "savory" ? SAVORY_CATEGORIES : SWEET_CATEGORIES;
    const data = pathChoice === "savory" ? SAVORY_DATA : SWEET_DATA;

    // Pick between 3 and 5 random categories (or all if fewer than 5)
    const count = Math.min(categories.length, Math.floor(Math.random() * 3) + 3); // 3-5
    const shuffled = [...categories].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, count);

    const newChecked: Record<string, boolean> = {};
    const newSelections: Record<string, string> = {};

    picked.forEach(({ key }) => {
      const items = (data as any)[key] as { region: string; item: string }[];
      if (items && items.length > 0) {
        const randomItem = items[Math.floor(Math.random() * items.length)];
        newChecked[key] = true;
        newSelections[key] = randomItem.item;
      }
    });

    if (pathChoice === "savory") {
      setSavoryChecked(newChecked);
      setSavorySelections(newSelections);
      setSavoryFilters({});
    } else {
      setSweetChecked(newChecked);
      setSweetSelections(newSelections);
      setSweetFilters({});
    }

    addLiveEntry({ text: "Random plate generated!", icon: "fork" });
  };

  return (
    <div
      className="min-h-screen h-screen w-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "transparent" }}
    >
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        onAnimationComplete={handleExitComplete}
        className="fixed inset-0 pointer-events-none"
        style={{ background: "var(--culturae-cover)", zIndex: 200 }}
      />

      <style>{`
        @keyframes text-glow {
          0%, 100% { text-shadow: 0 0 8px rgba(196,149,42,0.6), 0 0 16px rgba(196,149,42,0.3); }
          50% { text-shadow: 0 0 16px rgba(196,149,42,0.9), 0 0 32px rgba(196,149,42,0.5); }
        }
        .glow-text { animation: text-glow 2s ease-in-out infinite; }
        @keyframes amber-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }
      `}</style>

      {/* Navigation */}
      <div className="absolute top-6 left-6 z-50 flex gap-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { playClick(); handleNavigate("/"); }}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors"
        >
          <Home size={18} className="text-c-sepia" />
        </motion.button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl px-6 h-full overflow-y-auto py-12">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: isExiting ? -50 : 0, opacity: isExiting ? 0 : 1 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl mb-2" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.12em", fontWeight: 700 }}>
            Fusion Lab
          </h1>
          <p className="italic text-lg" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
            &ldquo;Ex pluribus unum&rdquo;<br />
            <span className="text-sm opacity-75">Out of many, one</span>
          </p>
        </motion.div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg p-1">
            <button
              onClick={() => { playClick(); setMode("culinary"); resetCulinary(); }}
              className={`px-6 py-2 rounded-md font-serif text-sm transition-all ${mode === "culinary" ? "bg-c-gold text-c-parchment shadow-md" : "text-c-sepia hover:bg-c-parchment-mid"}`}
            >
              Culinary Fusion
            </button>
            <button
              onClick={() => { playClick(); setMode("music"); }}
              className={`px-6 py-2 rounded-md font-serif text-sm transition-all ${mode === "music" ? "bg-c-gold text-c-parchment shadow-md" : "text-c-sepia hover:bg-c-parchment-mid"}`}
            >
              Melody Fusion
            </button>
          </div>

          {/* "Get Familiar" button — only visible in culinary mode */}
          {mode === "culinary" && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { playClick(); setShowExplainer(true); }}
              className="ml-3 flex items-center gap-1.5 px-3 py-2 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg hover:bg-c-parchment-mid hover:border-c-gold-light/40 transition-all shadow-md"
              title="Get Familiar — How Culinary Fusion works"
            >
              <span
                className="w-5 h-5 rounded-full bg-c-gold/20 border border-c-gold/30 flex items-center justify-center text-xs font-bold"
                style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold)" }}
              >
                ?
              </span>
              <span
                className="text-xs hidden sm:inline"
                style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-sepia)", letterSpacing: "0.03em" }}
              >
                Get Familiar
              </span>
            </motion.button>
          )}
        </div>

        {/* ─── "Get Familiar" Explainer Overlay ─── */}
        <AnimatePresence>
          {showExplainer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[300] flex items-center justify-center px-4"
              onClick={() => setShowExplainer(false)}
            >
              {/* Backdrop */}
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

              {/* Modal card */}
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                transition={{ type: "spring", damping: 25 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-lg w-full bg-c-parchment border-2 border-c-gold/40 rounded-xl shadow-2xl overflow-hidden"
                style={{ boxShadow: "0 0 40px rgba(196,149,42,0.2)" }}
              >
                {/* Top accent bar */}
                <div className="h-1.5 bg-gradient-to-r from-c-gold via-c-gold-light to-c-gold" />

                <div className="p-8">
                  <h3
                    className="text-xl text-center mb-6"
                    style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.08em" }}
                  >
                    How Culinary Fusion Works
                  </h3>

                  <div className="space-y-5">
                    {/* Step 1 */}
                    <div className="flex gap-3">
                      <div
                        className="w-7 h-7 rounded-full bg-c-gold flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                        style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-parchment)" }}
                      >
                        1
                      </div>
                      <div>
                        <p className="text-sm mb-0.5" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.02em" }}>
                          Choose Your Path
                        </p>
                        <p className="text-xs" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}>
                          Select either <strong>Sweet</strong> or <strong>Savory</strong> to set the foundation for your fusion plate.
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-3">
                      <div
                        className="w-7 h-7 rounded-full bg-c-gold flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                        style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-parchment)" }}
                      >
                        2
                      </div>
                      <div>
                        <p className="text-sm mb-0.5" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.02em" }}>
                          Build Your Combination
                        </p>
                        <p className="text-xs" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}>
                          Pick at least <strong>2 elements</strong> from different culinary categories. Each ingredient is tied to a real world region, and selecting one will pan the atlas to that part of the globe.
                        </p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-3">
                      <div
                        className="w-7 h-7 rounded-full bg-c-gold flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                        style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-parchment)" }}
                      >
                        3
                      </div>
                      <div>
                        <p className="text-sm mb-0.5" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.02em" }}>
                          Hear Your Synthesized Chord
                        </p>
                        <p className="text-xs" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}>
                          When you post your plate, each region in your fusion generates a unique synthesized tone. Africa uses sine waves, Asia uses triangle waves, Europe uses detuned sawtooth pairs, and so on. These layers combine into a one-of-a-kind chord that is mathematically unique to your combination &mdash; your <em>Acoustic DNA</em>.
                        </p>
                        <p className="text-xs mt-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}>
                          <strong>WARNING — USERS SENSITIVE TO SOUND VOLUME MAY WANT TO REDUCE THE VOLUME BEFORE AUDIO SYNTHESIS AS IT IS VERY LOUD</strong>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-6 h-px bg-gradient-to-r from-transparent via-c-gold-light/30 to-transparent" />

                  <p
                    className="text-xs text-center italic"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.7, lineHeight: 1.5 }}
                  >
                    Every sound is generated mathematically in real time &mdash; no audio files, no samples. Pure synthesis from your cultural combination.
                  </p>

                  {/* Close button */}
                  <div className="flex justify-center mt-6">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { playClick(); setShowExplainer(false); }}
                      className="px-6 py-2.5 bg-c-gold border-2 border-c-gold-dark rounded-lg text-c-parchment shadow-lg hover:bg-c-gold-dark transition-colors"
                      style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", letterSpacing: "0.04em" }}
                    >
                      Understood
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══════════ CULINARY MODE ══════════ */}
        {mode === "culinary" && (
          <AnimatePresence mode="wait">
            {/* Step 1: Choose Path */}
            {fusionStep === "choose" && (
              <motion.div key="choose" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center">
                <h2 className="text-3xl mb-8" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.08em" }}>
                  Choose your path
                </h2>
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center max-w-lg mx-auto">
                  {(["sweet", "savory"] as const).map((p) => (
                    <motion.button
                      key={p}
                      whileHover={{ scale: 1.08, y: -4 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { playClick(); setPathChoice(p); setFusionStep("build"); }}
                      className="w-52 h-52 rounded-2xl bg-c-parchment border-2 border-c-sepia/30 shadow-xl flex flex-col items-center justify-center gap-3 hover:border-c-gold-light transition-colors group"
                    >
                      {p === "sweet" ? (
                        <SweetIcon className="w-24 h-24 text-c-gold opacity-90 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <SavoryIcon className="w-24 h-24 text-c-gold opacity-90 group-hover:opacity-100 transition-opacity" />
                      )}
                      <span className="text-xl group-hover:text-c-gold transition-colors" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-warm)", letterSpacing: "0.08em" }}>
                        {p === "sweet" ? "Sweet" : "Savory"}
                      </span>
                      <span className="text-xs italic opacity-60" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                        {p === "sweet" ? "Dulcis" : "Salsus"}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Build Plate */}
            {fusionStep === "build" && pathChoice && (
              <motion.div key="build" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="flex items-center justify-between mb-6">
                  <button onClick={() => { playClick(); resetCulinary(); }} className="text-sm font-serif text-c-sepia hover:text-c-gold transition-colors underline underline-offset-4">
                    &larr; Back
                  </button>
                  <h2 className="text-xl" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.06em" }}>
                    Build your {pathChoice} plate
                  </h2>
                  <div className="flex items-center gap-3">
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={generateRandomPlate}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg hover:bg-c-parchment-mid hover:border-c-gold-light/40 transition-all shadow-md"
                      title="Random Plate — let fate decide"
                    >
                      <Dices size={15} className="text-c-gold" />
                      <span className="text-[10px] hidden sm:inline" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-sepia)", letterSpacing: "0.03em" }}>
                        Random
                      </span>
                    </motion.button>
                    <div className="text-xs font-serif text-c-sepia/60">{selectedCount} selected</div>
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {(pathChoice === "savory" ? SAVORY_CATEGORIES : SWEET_CATEGORIES).map(({ key, label, subtitle }) => {
                    const isChecked = pathChoice === "savory" ? savoryChecked[key] : sweetChecked[key];
                    const selection = pathChoice === "savory" ? savorySelections[key] : sweetSelections[key];
                    const regionFilter = pathChoice === "savory" ? savoryFilters[key] : sweetFilters[key];
                    const data = pathChoice === "savory" ? SAVORY_DATA[key as PlateCategory] : SWEET_DATA[key as SweetCategory];
                    const regions = pathChoice === "savory" ? savoryRegions : sweetRegions;
                    const filteredItems = regionFilter ? data.filter((d) => d.region === regionFilter) : data;

                    const toggleCheck = () => {
                      playTick();
                      if (pathChoice === "savory") {
                        setSavoryChecked((p) => ({ ...p, [key]: !p[key] }));
                        if (savoryChecked[key]) setSavorySelections((p) => { const n = { ...p }; delete n[key]; return n; });
                      } else {
                        setSweetChecked((p) => ({ ...p, [key]: !p[key] }));
                        if (sweetChecked[key]) setSweetSelections((p) => { const n = { ...p }; delete n[key]; return n; });
                      }
                    };
                    const setSelection = (val: string) => {
                      if (pathChoice === "savory") setSavorySelections((p) => ({ ...p, [key]: val }));
                      else setSweetSelections((p) => ({ ...p, [key]: val }));
                      // Pan map & log to ledger when an ingredient is selected
                      if (val) {
                        const dataSource = pathChoice === "savory"
                          ? SAVORY_DATA[key as PlateCategory]
                          : SWEET_DATA[key as SweetCategory];
                        const match = dataSource.find((d) => d.item === val);
                        if (match) {
                          const atlasId = plateRegionToAtlasId(match.region);
                          if (atlasId) {
                            panToRegion(atlasId);
                            setMapOpacity(0.25);
                            setCameraZoom(1.5);
                            // Restore after a moment
                            setTimeout(() => { setMapOpacity(0.15); setCameraZoom(1.3); }, 3000);
                          }
                          playTick();
                          addLiveEntry({
                            text: `${label}: ${val} (${match.region})`,
                            icon: "fork",
                          });
                        }
                      }
                    };
                    const setRegionFilter = (val: string) => {
                      if (pathChoice === "savory") {
                        setSavoryFilters((p) => ({ ...p, [key]: val }));
                        setSavorySelections((p) => { const n = { ...p }; delete n[key]; return n; });
                      } else {
                        setSweetFilters((p) => ({ ...p, [key]: val }));
                        setSweetSelections((p) => { const n = { ...p }; delete n[key]; return n; });
                      }
                      // Pan map to selected region
                      if (val) {
                        const atlasId = plateRegionToAtlasId(val);
                        if (atlasId) {
                          panToRegion(atlasId);
                          setMapOpacity(0.22);
                          setTimeout(() => setMapOpacity(0.15), 2500);
                        }
                        addLiveEntry({
                          text: `Exploring ${val}`,
                          icon: "map",
                        });
                      }
                    };

                    return (
                      <motion.div
                        key={key}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`bg-c-parchment border-2 rounded-lg p-4 shadow-md transition-colors ${isChecked ? "border-c-gold-light/60" : "border-c-sepia/15"}`}
                      >
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${isChecked ? "bg-c-gold border-c-gold-dark" : "bg-c-parchment-dark border-c-sepia/30"}`}
                            onClick={toggleCheck}
                          >
                            {isChecked && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M2 6l3 3 5-5" stroke="var(--culturae-parchment)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1" onClick={toggleCheck}>
                            <span className="text-sm" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.03em" }}>{label}</span>
                            <span className="ml-2 text-xs italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-gold)" }}>{subtitle}</span>
                          </div>
                          {isChecked && selection && (
                            <span className="text-[10px] px-2 py-0.5 bg-c-gold-light/20 rounded text-c-sepia max-w-[200px] truncate hidden sm:block" style={{ fontFamily: "Arial, sans-serif" }}>{selection}</span>
                          )}
                        </label>
                        <AnimatePresence>
                          {isChecked && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                                <div className="relative sm:w-48">
                                  <select value={regionFilter || ""} onChange={(e) => setRegionFilter(e.target.value)} className="w-full px-3 py-2 bg-c-parchment-dark border border-c-sepia/20 rounded-md text-xs appearance-none pr-7 focus:border-c-gold focus:outline-none" style={{ fontFamily: "Arial, sans-serif", color: "var(--culturae-warm)" }}>
                                    <option value="">All Regions</option>
                                    {regions.map((r) => <option key={r} value={r}>{r}</option>)}
                                  </select>
                                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-c-sepia/50 pointer-events-none" />
                                </div>
                                <div className="relative flex-1">
                                  <select value={selection || ""} onChange={(e) => setSelection(e.target.value)} className="w-full px-3 py-2 bg-c-parchment-dark border border-c-sepia/20 rounded-md text-xs appearance-none pr-7 focus:border-c-gold focus:outline-none" style={{ fontFamily: "Arial, sans-serif", color: "var(--culturae-warm)" }}>
                                    <option value="">Choose {label.toLowerCase()}...</option>
                                    {filteredItems.map((d) => <option key={`${d.region}-${d.item}`} value={d.item}>[{d.region}] {d.item}</option>)}
                                  </select>
                                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-c-sepia/50 pointer-events-none" />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Done Button */}
                <div className="flex flex-col items-center pb-12">
                  <motion.button
                    whileHover={canFinish ? { scale: 1.05 } : {}}
                    whileTap={canFinish ? { scale: 0.95 } : {}}
                    onClick={() => { if (canFinish) { playReveal(); setFusionStep("done"); } }}
                    disabled={!canFinish}
                    className={`px-10 py-4 rounded-lg shadow-xl transition-all border-2 ${canFinish ? "bg-c-gold text-c-parchment border-c-gold-dark cursor-pointer" : "bg-c-cover text-c-sepia/40 border-c-sepia/20 cursor-not-allowed"}`}
                    style={{ fontFamily: "'Cinzel', serif", fontSize: "1rem", letterSpacing: "0.06em" }}
                  >
                    Done
                  </motion.button>
                  {!canFinish && (
                    <p className="text-center text-xs mt-3 italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.6 }}>
                      Select at least 2 components to continue
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Summary / Post */}
            {fusionStep === "done" && (
              <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="text-center mb-6">
                  <h2 className="text-3xl mb-2" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.08em" }}>
                    Your {pathChoice === "savory" ? "Savory" : "Sweet"} Fusion Plate
                  </h2>
                  <p className="italic text-sm" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                    &ldquo;{pathChoice === "savory" ? "Gustus vincit omnia" : "Dulce bellum inexpertis"}&rdquo;
                  </p>
                </div>

                {/* Name Input with generative naming */}
                <div className="max-w-2xl mx-auto mb-4">
                  <label className="block text-center mb-2" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.75rem", color: "var(--culturae-sepia)", letterSpacing: "0.06em" }}>
                    Name your plate
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={plateName}
                      onChange={(e) => setPlateName(e.target.value)}
                      placeholder={generatedName || `${pathChoice === "savory" ? "Savory" : "Sweet"} Fusion Plate`}
                      maxLength={60}
                      className="flex-1 px-4 py-3 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg text-center focus:border-c-gold focus:outline-none shadow-inner"
                      style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", color: "var(--culturae-ink)" }}
                    />
                    <motion.button
                      whileHover={{ scale: 1.08, rotate: 15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => { playTick(); setNameTemplateIndex(i => i + 1); setPlateName(''); }}
                      className="px-3 py-3 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg hover:bg-c-parchment-mid transition-colors flex-shrink-0"
                      title="Regenerate Name"
                    >
                      <RefreshCw size={16} className="text-c-gold" />
                    </motion.button>
                  </div>
                  {generatedName && !plateName && (
                    <p className="text-center text-[10px] mt-1 italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-gold-light)" }}>
                      Generated: {generatedName}
                    </p>
                  )}
                </div>

                <div className="max-w-2xl mx-auto bg-c-parchment border-2 border-c-gold/40 rounded-xl p-8 shadow-2xl mb-6">
                  <div className="space-y-4">
                    {plateSummary.map(({ category, subtitle, item }, i) => (
                      <motion.div
                        key={category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3 pb-3 border-b border-c-sepia/10 last:border-0"
                      >
                        <div className="w-6 h-6 rounded-full bg-c-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.6rem", color: "var(--culturae-gold)" }}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.03em" }}>{category}</span>
                            <span className="text-[10px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-gold)" }}>{subtitle}</span>
                          </div>
                          <p className="text-sm" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warm)" }}>{item}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Anonymous posting message */}
                <p className="text-center text-xs mb-6 max-w-lg mx-auto" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.7, lineHeight: 1.6 }}>
                  Your plate will be saved to the gallery and posted anonymously. Other visitors can see and rate your fusion.
                  When you return in a new session, you'll find your plate alongside everyone else's creations.
                  No account needed &mdash; just pure culinary expression.
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center pb-3">
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); setFusionStep("build"); }}
                    className="px-6 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
                    style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", color: "var(--culturae-sepia)", letterSpacing: "0.04em" }}>
                    &larr; Edit Plate
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handlePostToGallery}
                    className="px-8 py-3 bg-c-gold border-2 border-c-gold-dark rounded-lg shadow-xl text-c-parchment hover:bg-c-gold-dark transition-colors"
                    style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", letterSpacing: "0.04em" }}>
                    Post to Gallery
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); resetCulinary(); }}
                    className="px-6 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
                    style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", color: "var(--culturae-sepia)", letterSpacing: "0.04em" }}>
                    Start Over
                  </motion.button>
                </div>

                {/* Volume warning — red text */}
                <p
                  className="text-center text-xs mt-2 max-w-lg mx-auto pb-4"
                  style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warning)", lineHeight: 1.6 }}
                >
                  WARNING — USERS SENSITIVE TO SOUND VOLUME MAY WANT TO REDUCE THE VOLUME BEFORE AUDIO SYNTHESIS AS IT IS VERY LOUD
                </p>
              </motion.div>
            )}

            {/* Step 4: Cultural Chord Visualization */}
            {fusionStep === "chord" && (
              <motion.div key="chord" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="text-center mb-6">
                  <h2 className="text-3xl mb-2" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.08em" }}>
                    Sealed &amp; Posted
                  </h2>
                  <p className="italic text-sm" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                    Your fusion has been inscribed into the Hall of Scrolls
                  </p>
                </div>

                {/* Compact plate summary */}
                <div className="max-w-2xl mx-auto bg-c-parchment border-2 border-c-gold/40 rounded-xl p-6 shadow-2xl mb-2">
                  <h3 className="text-lg text-center mb-3" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.05em" }}>
                    {chordFusionName}
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    {plateSummary.map(({ category, item }) => (
                      <span key={category} className="text-xs px-2 py-1 bg-c-gold-light/15 rounded border border-c-gold-light/20" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                        {category}: {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cultural Chord Visualizer — below summary card */}
                <CulturalChordVisualizer
                  fusionName={chordFusionName}
                  regionIds={chordRegionIds}
                  onComplete={handleChordComplete}
                />

                <p className="text-center text-xs mt-6 pb-12 italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.5 }}>
                  Navigating to the Hall of Scrolls after the chord seals&hellip;
                </p>

                {/* Post-fusion guided journey banner (Prompt 4) */}
                <AnimatePresence>
                  {showJourneyBanner && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: 0.5, duration: 0.6 }}
                      className="max-w-lg mx-auto mb-8 p-5 bg-c-parchment-dark border-2 border-c-atlas-blue/30 rounded-xl shadow-lg text-center"
                    >
                      <div className="flex items-center gap-3 mb-3 justify-center">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-c-atlas-blue/30 to-transparent" />
                        <span className="text-[8px] uppercase tracking-[0.2em] font-serif text-c-atlas-blue">Your Journey Continues</span>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-c-atlas-blue/30 to-transparent" />
                      </div>
                      <p
                        className="text-sm italic leading-relaxed mb-4"
                        style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warm)" }}
                      >
                        Your fusion connects {chordRegionIds.length} region{chordRegionIds.length !== 1 ? "s" : ""} on the Cultural Atlas.
                        After the chord seals, visit the Atlas to see how your fusion lines weave across the map,
                        or explore the Gallery to see how others have rated similar creations.
                      </p>
                      <div className="flex gap-3 justify-center flex-wrap">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { playClick(); setShowJourneyBanner(false); }}
                          className="px-4 py-2 bg-c-atlas-blue/15 border border-c-atlas-blue/30 rounded-lg hover:bg-c-atlas-blue/25 transition-colors"
                          style={{ fontFamily: "'Cinzel', serif", fontSize: "0.7rem", color: "var(--culturae-atlas-blue)", letterSpacing: "0.03em" }}
                        >
                          Understood
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* ══════════ MELODY FUSION — Holding Message ══════════ */}
        {mode === "music" && (
          <motion.div
            key="music"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8 }}
            className="w-full flex flex-col items-center justify-center py-16"
          >
            <div className="max-w-lg mx-auto text-center">
              {/* Ornate divider top */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.5 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
              >
                <OrnateDivider />
              </motion.div>

              {/* Holding message */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, delay: 0.6 }}
                className="my-10 px-6"
              >
                <p
                  className="text-lg leading-relaxed"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontStyle: "italic",
                    fontWeight: 400,
                    color: "var(--culturae-sepia)",
                    lineHeight: 1.8,
                  }}
                >
                  The Melody Fusion awaits its final instrument&thinsp;&mdash;&thinsp;authentic
                  regional audio manuscripts are being gathered from across the continents.
                  This chamber will open when the collection is complete.
                </p>

                {/* Subtle amber glow accent line */}
                <div
                  className="mt-8 mx-auto h-px w-24"
                  style={{
                    background: "linear-gradient(90deg, transparent, var(--culturae-gold-light), transparent)",
                    animation: "amber-pulse 3s ease-in-out infinite",
                  }}
                />
              </motion.div>

              {/* Ornate divider bottom */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.5 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
              >
                <OrnateDivider />
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Gallery Link */}
        <div className="flex justify-center mt-8 pb-8">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); handleNavigate("/gallery"); }}
            className="px-8 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg font-serif text-sm text-c-sepia hover:bg-c-parchment-mid hover:border-c-sepia/50 transition-all shadow-lg">
            Visit the Fusion Gallery &rarr;
          </motion.button>
        </div>
      </div>
    </div>
  );
}