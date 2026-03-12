import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, MapPin, X, Feather } from "lucide-react";
import { QuizSmallIcon, FusionSmallIcon, ForkSmallIcon, NoteSmallIcon, StarSmallIcon } from "./ThemeIcons";
import { useLivingEcosystem } from "./LivingEcosystemProvider";
import { getStorageItem, STORAGE_KEYS } from "../utils/localStorage";
import { getQuizResults, getUserFusions, type QuizResult, type UserFusion } from "../utils/userData";
import { ATLAS_REGIONS } from "../data/atlasData";
import { playReveal, playClick, playTick } from "../utils/sounds";

/**
 * Scholar's Ledger
 * A collapsible right-edge sidebar that tracks the Scholar's progress.
 *
 * Features:
 * - Auto-peeks (slides out partially) when new data arrives from any route
 * - Full-open mode with scrollable history
 * - "Live entries" stream from DiscoveryQuiz answers and FusionLab selections
 * - Ink-drawing reveal animation on new entries
 * - Tattered parchment aesthetic with Cormorant Garamond
 * - playTick() on interactions
 */

interface LedgerEntry {
  id: string;
  type: "journal" | "quiz" | "fusion";
  title: string;
  subtitle: string;
  timestamp: string;
}

export function ScholarLedger() {
  const {
    ledgerOpen, setLedgerOpen, ledgerPulse, ledgerPeek,
    liveEntries, peekLedger,
  } = useLivingEcosystem();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [scholarName, setScholarName] = useState<string>("");
  const [inkRevealKey, setInkRevealKey] = useState(0);
  const prevPulse = useRef(ledgerPulse);

  // Read current data from localStorage
  const refreshData = useCallback(() => {
    const name = getStorageItem<string>(STORAGE_KEYS.SCHOLAR_NAME, "");
    setScholarName(name);

    const journal = getStorageItem<string[]>("culturae_journal", []);
    const quizResults = getQuizResults();
    const fusions = getUserFusions();

    const allEntries: LedgerEntry[] = [];

    // Journal entries (most recent 3)
    journal.slice(-3).reverse().forEach((regionId) => {
      const region = ATLAS_REGIONS[regionId];
      if (region) {
        allEntries.push({
          id: `journal-${regionId}`,
          type: "journal",
          title: region.displayName,
          subtitle: `${region.continent} / ${region.direction}`,
          timestamp: "",
        });
      }
    });

    // Recent quiz results
    quizResults.slice(-3).reverse().forEach((qr) => {
      allEntries.push({
        id: `quiz-${qr.type}-${qr.regionId}-${qr.date}`,
        type: "quiz",
        title: qr.resultTitle,
        subtitle: `${qr.type === "food" ? "Culinary" : "Musical"} Kin (${qr.percentage}%)`,
        timestamp: qr.date,
      });
    });

    // Recent fusions
    fusions.slice(-3).reverse().forEach((f) => {
      allEntries.push({
        id: `fusion-${f.id}`,
        type: "fusion",
        title: f.name,
        subtitle: `${f.path} fusion - ${f.elements.length} elements`,
        timestamp: f.createdAt,
      });
    });

    setEntries(allEntries.slice(0, 7));
  }, []);

  // Initial load
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Listen to storage events (cross-tab) and custom events (same-tab)
  useEffect(() => {
    const handleStorage = () => refreshData();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("culturae-data-update", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("culturae-data-update", handleStorage);
    };
  }, [refreshData]);

  // React to ledger pulses from context (new data saved)
  useEffect(() => {
    if (ledgerPulse !== prevPulse.current) {
      prevPulse.current = ledgerPulse;
      refreshData();
      setInkRevealKey((k) => k + 1);
      playReveal();
    }
  }, [ledgerPulse, refreshData]);

  // Periodic refresh
  useEffect(() => {
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, [refreshData]);

  const typeIcon = (type: string) => {
    switch (type) {
      case "journal": return <MapPin size={10} className="text-c-gold-light" />;
      case "quiz": return <QuizSmallIcon className="w-2.5 h-2.5" style={{ color: typeColor("quiz") }} />;
      case "fusion": return <FusionSmallIcon className="w-2.5 h-2.5" style={{ color: typeColor("fusion") }} />;
      default: return null;
    }
  };

  const typeColor = (type: string) => {
    switch (type) {
      case "journal": return "#c4952a";
      case "quiz": return "#7a2ab5";
      case "fusion": return "#2a6cb5";
      default: return "#5a4225";
    }
  };

  const liveIcon = (icon: string) => {
    switch (icon) {
      case "quill": return <Feather size={9} className="text-c-gold" />;
      case "fork": return <ForkSmallIcon className="w-2.5 h-2.5 text-c-sepia" />;
      case "note": return <NoteSmallIcon className="w-2.5 h-2.5 text-c-sepia" />;
      case "map": return <MapPin size={9} className="text-c-gold-light" />;
      case "star": return <StarSmallIcon className="w-2.5 h-2.5 text-c-gold-light" />;
      default: return null;
    }
  };

  // Determine if sidebar should show (full open or peeking)
  const isVisible = ledgerOpen || ledgerPeek;
  const sidebarWidth = ledgerOpen ? 280 : 180;

  return (
    <>
      {/* ─── Collapsed Tab ─── */}
      <AnimatePresence>
        {!isVisible && (
          <motion.button
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => { playTick(); setLedgerOpen(true); }}
            className="fixed right-0 top-1/2 -translate-y-1/2 z-[45] flex items-center gap-1 px-2 py-4 rounded-l-lg border-2 border-r-0 border-c-sepia/30 shadow-lg hover:bg-c-parchment-mid transition-colors"
            style={{
              background: "rgba(244, 236, 224, 0.95)",
              writingMode: "vertical-rl",
              textOrientation: "mixed",
              fontFamily: "'Cinzel', serif",
              fontSize: "0.6rem",
              letterSpacing: "0.15em",
              color: "var(--culturae-sepia)",
            }}
          >
            <BookOpen size={12} className="rotate-90 mb-1" />
            LEDGER
            {liveEntries.length > 0 && (
              <motion.div
                className="absolute -left-1 -top-1 w-3 h-3 rounded-full bg-c-gold-light"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ─── Sidebar (full or peek) ─── */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 z-[45] flex flex-col"
            style={{
              width: sidebarWidth,
              background: "rgba(237, 227, 210, 0.97)",
              borderLeft: "3px solid rgba(90, 66, 37, 0.25)",
              boxShadow: "-6px 0 30px rgba(0,0,0,0.2), -2px 0 8px rgba(90,66,37,0.1)",
              // Tattered parchment edges
              maskImage: "linear-gradient(to left, black 95%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to left, black 95%, transparent 100%)",
            }}
          >
            {/* Parchment texture overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMC41IiBmaWxsPSJyZ2JhKDkwLDY2LDM3LDAuMikiLz48L3N2Zz4=')",
                backgroundSize: "40px 40px",
              }}
            />

            {/* Header */}
            <div className="flex items-center justify-between px-3 pt-4 pb-2 border-b border-c-sepia/15 relative">
              <div className="flex items-center gap-2">
                <BookOpen size={14} className="text-c-gold" />
                {ledgerOpen && (
                  <h3
                    style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: "0.7rem",
                      letterSpacing: "0.08em",
                      color: "var(--culturae-ink)",
                    }}
                  >
                    Scholar&rsquo;s Ledger
                  </h3>
                )}
              </div>
              <div className="flex items-center gap-1">
                {ledgerPeek && !ledgerOpen && (
                  <button
                    onClick={() => { playTick(); setLedgerOpen(true); }}
                    className="p-1 rounded hover:bg-c-sepia/10 transition-colors"
                    title="Expand"
                  >
                    <BookOpen size={12} className="text-c-sepia/60" />
                  </button>
                )}
                <button
                  onClick={() => { playClick(); setLedgerOpen(false); }}
                  className="p-1 rounded hover:bg-c-sepia/10 transition-colors"
                >
                  <X size={12} className="text-c-sepia" />
                </button>
              </div>
            </div>

            {/* Scholar Name (full mode only) */}
            {ledgerOpen && scholarName && (
              <div className="px-3 py-2 border-b border-c-sepia/10">
                <span
                  className="block text-[7px] uppercase tracking-[0.2em] mb-0.5"
                  style={{ fontFamily: "Arial, sans-serif", color: "var(--culturae-sepia)", opacity: 0.5 }}
                >
                  Scholar
                </span>
                <p
                  className="italic"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: "0.95rem",
                    color: "var(--culturae-ink)",
                  }}
                >
                  {scholarName}
                </p>
              </div>
            )}

            {/* ─── Live Activity Stream ─── */}
            {liveEntries.length > 0 && (
              <div className="px-3 py-2 border-b border-c-gold-light/20 bg-c-gold-light/5">
                <span
                  className="block text-[7px] uppercase tracking-[0.15em] mb-1.5"
                  style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold)", opacity: 0.8 }}
                >
                  {ledgerOpen ? "Live Activity" : "Live"}
                </span>
                <div className="space-y-1">
                  {liveEntries.slice(0, ledgerOpen ? 5 : 3).map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      initial={{ x: 30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{
                        duration: 0.4,
                        delay: i * 0.05,
                        ease: "easeOut",
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <div className="flex-shrink-0 w-4 h-4 rounded-full bg-c-gold-light/10 flex items-center justify-center">
                        {liveIcon(entry.icon)}
                      </div>
                      <motion.p
                        className="text-[10px] truncate leading-tight"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          color: "var(--culturae-warm)",
                          fontStyle: "italic",
                        }}
                        // Ink-write animation
                        initial={{ clipPath: "inset(0 100% 0 0)" }}
                        animate={{ clipPath: "inset(0 0% 0 0)" }}
                        transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: "easeOut" }}
                      >
                        {entry.text}
                      </motion.p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ─── Persistent Entries (full mode) ─── */}
            {ledgerOpen && (
              <div className="flex-1 overflow-y-auto px-3 py-2">
                {entries.length === 0 ? (
                  <div className="text-center py-6">
                    <Feather size={20} className="mx-auto mb-3 text-c-sepia/30" />
                    <p
                      className="italic opacity-50"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: "0.8rem",
                        color: "var(--culturae-sepia)",
                      }}
                    >
                      Your journey awaits...
                      <br />
                      <span className="text-[0.65rem]">
                        Take a quiz, save a region, or create a fusion
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <span
                      className="block text-[7px] uppercase tracking-[0.15em] mb-1.5"
                      style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-sepia)", opacity: 0.5 }}
                    >
                      Recent Discoveries
                    </span>
                    {entries.map((entry, i) => (
                      <motion.div
                        key={`${entry.id}-${inkRevealKey}`}
                        initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                        animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                        transition={{
                          duration: 0.7,
                          delay: i * 0.1,
                          ease: "easeOut",
                        }}
                        className="p-2 rounded-lg border border-c-sepia/8 bg-c-parchment/50"
                      >
                        <div className="flex items-start gap-1.5">
                          <div
                            className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{
                              background: `${typeColor(entry.type)}12`,
                              border: `1px solid ${typeColor(entry.type)}25`,
                            }}
                          >
                            {typeIcon(entry.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-[11px] truncate"
                              style={{
                                fontFamily: "'Cinzel', serif",
                                color: "var(--culturae-ink)",
                                letterSpacing: "0.02em",
                              }}
                            >
                              {entry.title}
                            </p>
                            <p
                              className="text-[9px] italic truncate"
                              style={{
                                fontFamily: "'Cormorant Garamond', serif",
                                color: "var(--culturae-sepia)",
                                opacity: 0.6,
                              }}
                            >
                              {entry.subtitle}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            {ledgerOpen && (
              <div className="px-3 py-2 border-t border-c-sepia/10">
                <p
                  className="text-center italic opacity-35"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: "0.65rem",
                    color: "var(--culturae-sepia)",
                  }}
                >
                  &ldquo;Scientia potentia est&rdquo;
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}