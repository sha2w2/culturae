import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { AtlasRegionPanel } from "../components/AtlasRegionPanel";
import { ShareMenu } from "../components/ShareMenu";
import { Home, BookOpen, Compass } from "lucide-react";
import { ATLAS_REGIONS, ALL_REGION_IDS } from "../data/atlasData";
import { getStorageItem, setStorageItem } from "../utils/localStorage";
import {
  getRegionStatuses,
  getFusionLines,
  type RegionStatusInfo,
  type FusionLine,
} from "../utils/userData";
import { buildRegionShareData, buildAtlasShareData } from "../utils/sharing";
import { playClick, playReveal, playTick } from "../utils/sounds";
import mapImage from "figma:asset/97be1b18adeba7395781ab1593abf2e22f57cb52.png";

const JOURNAL_KEY = "culturae_journal";

export function CulturalAtlas() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isExiting, setIsExiting] = useState(false);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [drawnPopup, setDrawnPopup] = useState<string | null>(null);

  const highlightedRegion = searchParams.get("highlight");

  const clearHighlight = useCallback(() => {
    if (highlightedRegion) setSearchParams({}, { replace: true });
  }, [highlightedRegion, setSearchParams]);

  const [journalRegions, setJournalRegions] = useState<string[]>(() =>
    getStorageItem<string[]>(JOURNAL_KEY, [])
  );

  useEffect(() => {
    setStorageItem(JOURNAL_KEY, journalRegions);
  }, [journalRegions]);

  // Region statuses (saved, quiz, fusion, multi)
  const regionStatuses = useMemo(
    () => getRegionStatuses(journalRegions),
    [journalRegions]
  );

  // Fusion lines for map
  const fusionLines = useMemo(() => getFusionLines(), []);

  const handleRegionClick = useCallback(
    (regionId: string) => {
      const status = regionStatuses[regionId];
      // If multi-condition, show the "drawn" popup
      if (status && status.conditionCount > 1) {
        playReveal();
        setDrawnPopup(regionId);
        return;
      }
      playClick();
      setActiveRegion(regionId);
      if (regionId === highlightedRegion) clearHighlight();
    },
    [highlightedRegion, clearHighlight, regionStatuses]
  );

  const handleSaveToJournal = useCallback((regionId: string) => {
    playTick();
    setJournalRegions((prev) => {
      if (prev.includes(regionId)) return prev;
      return [...prev, regionId];
    });
  }, []);

  const handleDiscover = useCallback(() => {
    const unvisited = ALL_REGION_IDS.filter((id) => !journalRegions.includes(id));
    if (unvisited.length === 0) return;
    playClick();
    const pick = unvisited[Math.floor(Math.random() * unvisited.length)];
    setActiveRegion(pick);
  }, [journalRegions]);

  const handleFusionLineClick = (line: FusionLine) => {
    playClick();
    navigate("/gallery");
  };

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

  // Build curved path between two map points
  const buildCurvedPath = (x1: number, y1: number, x2: number, y2: number): string => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const offset = dist * 0.3;
    const cx = mx - (dy / dist) * offset;
    const cy = my + (dx / dist) * offset;
    return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  };

  // Get point color/shape based on status
  const getPointStyle = (regionId: string) => {
    const status = regionStatuses[regionId];
    const isHighlighted = highlightedRegion === regionId;
    const isSaved = journalRegions.includes(regionId);

    if (isHighlighted) {
      return { color: "var(--culturae-atlas-blue)", borderColor: "var(--culturae-parchment)", glow: "point-pulse-blue", isStar: false };
    }
    if (status) {
      if (status.status === "multi") {
        return { color: "var(--culturae-gold-light)", borderColor: "var(--culturae-sepia)", glow: "point-pulse-star", isStar: true };
      }
      if (status.status === "food-quiz") {
        return { color: "var(--culturae-quiz-red)", borderColor: "#8a2a1e", glow: "point-pulse-red", isStar: false };
      }
      if (status.status === "music-quiz") {
        return { color: "var(--culturae-quiz-purple)", borderColor: "#5a1e8a", glow: "point-pulse-purple", isStar: false };
      }
      if (status.status === "fusion") {
        return { color: "var(--culturae-atlas-blue)", borderColor: "var(--culturae-atlas-blue-dark)", glow: "", isStar: false };
      }
    }
    if (isSaved) {
      return { color: "var(--culturae-gold-light)", borderColor: "var(--culturae-sepia)", glow: "point-pulse", isStar: false };
    }
    return { color: "var(--culturae-gold)", borderColor: "var(--culturae-sepia)", glow: "", isStar: false };
  };

  // Build hover tooltip content
  const getHoverContent = (regionId: string) => {
    const region = ATLAS_REGIONS[regionId];
    if (!region) return null;
    const status = regionStatuses[regionId];

    let extra = null;
    if (status?.foodQuiz) {
      extra = (
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "0.5rem", color: "#ff6b6b", fontStyle: "italic" }}>
          {status.foodQuiz.resultTitle} ({status.foodQuiz.percentage}%)
        </p>
      );
    }
    if (status?.musicQuiz) {
      extra = (
        <>
          {extra}
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "0.5rem", color: "#b794f6", fontStyle: "italic" }}>
            {status.musicQuiz.resultTitle} ({status.musicQuiz.percentage}%)
          </p>
        </>
      );
    }

    return (
      <>
        <p className="whitespace-nowrap" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.65rem", color: "var(--culturae-parchment)", letterSpacing: "0.05em" }}>
          {region.displayName}
        </p>
        <p className="whitespace-nowrap" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "0.55rem", color: highlightedRegion === regionId ? "#4a9eed" : "var(--culturae-gold-light)", fontStyle: "italic" }}>
          {region.continent} / {region.direction === "center" ? "" : region.direction.charAt(0).toUpperCase() + region.direction.slice(1)}
        </p>
        {extra}
      </>
    );
  };

  // Build "drawn to this region" popup stats
  const getDrawnStats = (regionId: string) => {
    const status = regionStatuses[regionId];
    const region = ATLAS_REGIONS[regionId];
    if (!status || !region) return null;

    const lines: string[] = [];
    if (status.isSaved) lines.push("Saved to your journal");
    if (status.foodQuiz) lines.push(`Culinary Kin: ${status.foodQuiz.resultTitle} (${status.foodQuiz.percentage}%)`);
    if (status.musicQuiz) lines.push(`Musical Kin: ${status.musicQuiz.resultTitle} (${status.musicQuiz.percentage}%)`);
    if (status.hasFusionLine) lines.push("Connected via Culinary Fusion");
    return lines;
  };

  return (
    <div className="min-h-screen h-screen w-full flex flex-col items-center relative overflow-hidden" style={{ background: "transparent" }}>
      {/* Atlas point pulse animations */}
      <style>{`
        @keyframes atlas-pulse {
          0%, 100% { box-shadow: 0 0 4px 1px rgba(196,149,42,0.4); }
          50% { box-shadow: 0 0 10px 3px rgba(196,149,42,0.7); }
        }
        @keyframes atlas-pulse-blue {
          0%, 100% { box-shadow: 0 0 6px 2px rgba(42,108,181,0.4); }
          50% { box-shadow: 0 0 14px 5px rgba(42,108,181,0.8); }
        }
        @keyframes atlas-pulse-red {
          0%, 100% { box-shadow: 0 0 4px 1px rgba(181,58,42,0.4); }
          50% { box-shadow: 0 0 10px 3px rgba(181,58,42,0.7); }
        }
        @keyframes atlas-pulse-purple {
          0%, 100% { box-shadow: 0 0 4px 1px rgba(122,42,181,0.4); }
          50% { box-shadow: 0 0 10px 3px rgba(122,42,181,0.7); }
        }
        @keyframes atlas-pulse-star {
          0%, 100% { filter: drop-shadow(0 0 3px rgba(196,149,42,0.5)); }
          50% { filter: drop-shadow(0 0 8px rgba(196,149,42,0.9)); }
        }
        .point-pulse { animation: atlas-pulse 2s ease-in-out infinite; }
        .point-pulse-blue { animation: atlas-pulse-blue 1.5s ease-in-out infinite; }
        .point-pulse-red { animation: atlas-pulse-red 2s ease-in-out infinite; }
        .point-pulse-purple { animation: atlas-pulse-purple 2s ease-in-out infinite; }
        .point-pulse-star { animation: atlas-pulse-star 2s ease-in-out infinite; }
      `}</style>

      <motion.div initial={{ opacity: 1 }} animate={{ opacity: isExiting ? 1 : 0 }} transition={{ duration: 1.2, ease: "easeInOut" }} onAnimationComplete={handleExitComplete} className="fixed inset-0 pointer-events-none" style={{ background: "var(--culturae-cover)", zIndex: 200 }} />

      {/* Home */}
      <div className="absolute top-6 left-6 z-50 flex gap-3">
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); handleNavigate("/"); }}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors">
          <Home size={18} className="text-c-sepia" />
        </motion.button>
      </div>

      {/* Journal + Share */}
      <div className="fixed top-6 right-6 z-50 flex gap-2">
        <ShareMenu data={buildAtlasShareData()} size={15} />
        <motion.button initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: "spring" }}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => { playClick(); handleNavigate("/journal"); }}
          className="w-12 h-12 rounded-full bg-c-gold border-2 border-c-sepia flex items-center justify-center shadow-xl hover:bg-c-gold-dark transition-colors"
          title="Open Journal">
          <BookOpen size={20} className="text-c-parchment" />
        </motion.button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full h-full overflow-y-auto">
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: isExiting ? -50 : 0, opacity: isExiting ? 0 : 1 }} transition={{ duration: 0.8 }} className="text-center pt-6 pb-3 px-4">
          <h1 className="text-3xl md:text-4xl mb-1" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.12em", fontWeight: 700 }}>
            Cultural Atlas
          </h1>
          <p className="italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", fontSize: "0.95rem" }}>
            &ldquo;Orbis terrarum culturae&rdquo;
          </p>
        </motion.div>

        {/* Map Container */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: isExiting ? 0 : 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative w-full max-w-6xl mx-auto px-2 md:px-4">
          <div className="relative w-full" style={{ aspectRatio: "1000 / 600" }}>
            <img src={mapImage} alt="Cultural Atlas World Map" className="w-full h-full object-contain select-none pointer-events-none" draggable={false} />

            {/* Fusion connection lines (SVG overlay) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ zIndex: 5 }}>
              {fusionLines.map((line, i) => {
                const fromRegion = ATLAS_REGIONS[line.from];
                const toRegion = ATLAS_REGIONS[line.to];
                if (!fromRegion || !toRegion) return null;
                const path = buildCurvedPath(fromRegion.mapX, fromRegion.mapY, toRegion.mapX, toRegion.mapY);
                return (
                  <g key={`${line.from}-${line.to}-${i}`}>
                    <path
                      d={path}
                      fill="none"
                      stroke="rgba(42,108,181,0.5)"
                      strokeWidth="0.3"
                      strokeDasharray="1 0.5"
                      className="pointer-events-auto cursor-pointer"
                      onClick={() => handleFusionLineClick(line)}
                      style={{ transition: "stroke 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.stroke = "rgba(42,108,181,0.9)")}
                      onMouseLeave={(e) => (e.currentTarget.style.stroke = "rgba(42,108,181,0.5)")}
                    />
                    <title>{line.fusionName} — Click to view in Gallery</title>
                  </g>
                );
              })}
            </svg>

            {/* Region points */}
            {Object.values(ATLAS_REGIONS).map((region) => {
              const style = getPointStyle(region.id);
              const isActive = activeRegion === region.id;
              const isHovered = hoveredRegion === region.id;
              const isHighlighted = highlightedRegion === region.id;

              if (style.isStar) {
                return (
                  <button
                    key={region.id}
                    className="atlas-point absolute cursor-pointer"
                    style={{
                      left: `${region.mapX}%`,
                      top: `${region.mapY}%`,
                      transform: "translate(-50%, -50%)",
                      width: 18,
                      height: 18,
                      zIndex: 10,
                      background: "none",
                      border: "none",
                      padding: 0,
                    }}
                    onClick={() => handleRegionClick(region.id)}
                    onMouseEnter={() => setHoveredRegion(region.id)}
                    onMouseLeave={() => setHoveredRegion(null)}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18">
                      <polygon
                        points="12,2 15,9 22,9.5 17,14.5 18.5,22 12,18 5.5,22 7,14.5 2,9.5 9,9"
                        fill={style.color}
                        stroke={style.borderColor}
                        strokeWidth="1.5"
                        className={style.glow}
                      />
                    </svg>
                    {isHovered && (
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-[#1a1005]/90 backdrop-blur-sm rounded px-2 py-1 z-50 border border-[#c4952a]/30">
                        {getHoverContent(region.id)}
                      </div>
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={region.id}
                  className={`atlas-point absolute rounded-full cursor-pointer transition-all duration-200 ${style.glow}`}
                  style={{
                    left: `${region.mapX}%`,
                    top: `${region.mapY}%`,
                    transform: `translate(-50%, -50%) scale(${isActive || isHighlighted ? 1.5 : isHovered ? 1.3 : 1})`,
                    width: 10,
                    height: 10,
                    backgroundColor: style.color,
                    border: `2px solid ${style.borderColor}`,
                    zIndex: isActive || isHighlighted ? 15 : 10,
                    boxShadow: isHighlighted ? `0 0 12px 4px ${style.color}80` : isActive ? `0 0 8px 2px ${style.color}60` : "none",
                  }}
                  onClick={() => handleRegionClick(region.id)}
                  onMouseEnter={() => setHoveredRegion(region.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                >
                  {isHovered && (
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-[#1a1005]/90 backdrop-blur-sm rounded px-2 py-1 z-50 border border-[#c4952a]/30 pointer-events-none">
                      {getHoverContent(region.id)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Discover Button */}
        <div className="flex justify-center py-4">
          <motion.button
            whileHover={{ scale: 1.08, rotate: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDiscover}
            className="px-6 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg font-serif text-sm text-c-sepia hover:bg-c-parchment-mid transition-all shadow-lg flex items-center gap-2"
          >
            <Compass size={16} />
            Discover a Region
          </motion.button>
        </div>
      </div>

      {/* Region Panel Overlay */}
      <AnimatePresence>
        {activeRegion && (
          <motion.div
            key="region-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
            onClick={() => { setActiveRegion(null); clearHighlight(); }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 20 }}
              className="max-w-xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <AtlasRegionPanel
                region={ATLAS_REGIONS[activeRegion]}
                onClose={() => { setActiveRegion(null); clearHighlight(); }}
                onSaveToJournal={() => handleSaveToJournal(activeRegion)}
                isSaved={journalRegions.includes(activeRegion)}
              />
            </motion.div>
          </motion.div>
        )}

        {/* Drawn to Region Popup */}
        {drawnPopup && (
          <motion.div
            key="drawn-popup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setDrawnPopup(null)}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", damping: 18 }}
              className="bg-c-parchment border-2 border-c-gold-light rounded-xl p-6 max-w-md w-full shadow-2xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-3xl mb-2">⭐</div>
              <h3 className="text-xl mb-2" style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.05em" }}>
                Drawn to {ATLAS_REGIONS[drawnPopup]?.displayName}
              </h3>
              <p className="italic text-sm mb-4" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}>
                Multiple paths have led you here
              </p>
              <div className="space-y-2 mb-4">
                {getDrawnStats(drawnPopup)?.map((line, i) => (
                  <div key={i} className="text-sm px-3 py-1.5 bg-c-gold-light/10 rounded border border-c-gold-light/20" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warm)" }}>
                    {line}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setDrawnPopup(null); setActiveRegion(drawnPopup); }}
                  className="px-5 py-2 bg-c-gold text-c-parchment rounded-lg font-serif text-sm hover:bg-c-gold-dark transition-colors"
                >
                  Explore Region
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDrawnPopup(null)}
                  className="px-5 py-2 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg font-serif text-sm text-c-sepia hover:bg-c-parchment-mid transition-colors"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}