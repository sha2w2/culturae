import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Home, Trash2, MapPin } from "lucide-react";
import { playClick } from "../utils/sounds";
import { ATLAS_REGIONS, CONTINENTS } from "../data/atlasData";
import { getStorageItem, setStorageItem } from "../utils/localStorage";

const JOURNAL_KEY = "culturae_journal";

export function Journal() {
  const navigate = useNavigate();
  const [isExiting, setIsExiting] = useState(false);
  const [savedRegions, setSavedRegions] = useState<string[]>(() =>
    getStorageItem<string[]>(JOURNAL_KEY, [])
  );
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);

  useEffect(() => {
    setStorageItem(JOURNAL_KEY, savedRegions);
  }, [savedRegions]);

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

  const handleRemove = (regionId: string) => {
    setSavedRegions((prev) => prev.filter((id) => id !== regionId));
    if (expandedRegion === regionId) setExpandedRegion(null);
  };

  // Group saved regions by continent
  const groupedRegions: Record<string, string[]> = {};
  for (const [continent, ids] of Object.entries(CONTINENTS)) {
    const saved = ids.filter((id) => savedRegions.includes(id));
    if (saved.length > 0) {
      groupedRegions[continent] = saved;
    }
  }

  const totalRegions = Object.keys(ATLAS_REGIONS).length;

  return (
    <div
      className="min-h-screen h-screen w-full flex flex-col items-center relative overflow-hidden"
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

      {/* Navigation */}
      <div className="absolute top-6 left-6 z-50 flex gap-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigate("/")}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors"
        >
          <Home size={18} className="text-c-sepia" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigate("/atlas")}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors"
          title="Back to Atlas"
        >
          <MapPin size={18} className="text-c-sepia" />
        </motion.button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-3xl px-6 h-full overflow-y-auto py-12">
        {/* Header */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: isExiting ? -50 : 0, opacity: isExiting ? 0 : 1 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h1
            className="text-4xl md:text-5xl mb-2"
            style={{
              fontFamily: "'Cinzel', serif",
              color: "var(--culturae-ink)",
              letterSpacing: "0.12em",
              fontWeight: 700,
            }}
          >
            Journal
          </h1>
          <p
            className="italic"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "var(--culturae-sepia)",
              fontSize: "1rem",
            }}
          >
            &ldquo;Liber memoriae&rdquo; — The book of memory
          </p>
          <p
            className="mt-2"
            style={{
              fontFamily: "Arial, sans-serif",
              color: "var(--culturae-sepia-light)",
              fontSize: "0.75rem",
            }}
          >
            {savedRegions.length} of {totalRegions} regions saved
          </p>
        </motion.div>

        {/* Empty state */}
        {savedRegions.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-16"
          >
            <div
              className="w-20 h-20 mx-auto mb-6 rounded-full bg-c-parchment-dark border-2 border-c-sepia/20 flex items-center justify-center"
            >
              <MapPin size={32} className="text-c-sepia/40" />
            </div>
            <p
              className="italic mb-4"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--culturae-sepia)",
                fontSize: "1.1rem",
              }}
            >
              Your journal awaits its first entry
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleNavigate("/atlas")}
              className="px-6 py-2.5 bg-c-gold text-c-parchment border-2 border-c-gold-dark rounded-lg shadow-lg hover:bg-c-gold-dark transition-colors"
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "0.8rem",
                letterSpacing: "0.05em",
              }}
            >
              Explore the Atlas
            </motion.button>
          </motion.div>
        )}

        {/* Saved regions grouped by continent */}
        {Object.entries(groupedRegions).map(([continent, regionIds], ci) => (
          <motion.div
            key={continent}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + ci * 0.1 }}
            className="mb-8"
          >
            {/* Continent header */}
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px flex-1 bg-c-gold/30" />
              <h2
                style={{
                  fontFamily: "'Cinzel', serif",
                  color: "var(--culturae-ink)",
                  fontSize: "0.9rem",
                  letterSpacing: "0.1em",
                }}
              >
                {continent}
              </h2>
              <div className="h-px flex-1 bg-c-gold/30" />
            </div>

            {/* Region cards */}
            <div className="space-y-3">
              {regionIds.map((regionId) => {
                const region = ATLAS_REGIONS[regionId];
                if (!region) return null;
                const isExpanded = expandedRegion === regionId;

                return (
                  <motion.div
                    key={regionId}
                    layout
                    className="bg-c-parchment border border-c-sepia/20 rounded-lg overflow-hidden shadow-md"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(90,66,37,0.03) 24px, rgba(90,66,37,0.03) 25px)",
                    }}
                  >
                    {/* Card header */}
                    <button
                      onClick={() =>
                        setExpandedRegion(isExpanded ? null : regionId)
                      }
                      className="w-full text-left p-4 flex items-start justify-between hover:bg-c-parchment-dark/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{
                              background: "var(--culturae-gold-light)",
                              boxShadow: "0 0 4px var(--culturae-gold-light)",
                            }}
                          />
                          <p
                            className="uppercase"
                            style={{
                              fontFamily: "Arial, sans-serif",
                              fontSize: "0.55rem",
                              color: "var(--culturae-gold)",
                              letterSpacing: "0.12em",
                            }}
                          >
                            {region.direction === "center"
                              ? ""
                              : region.direction}
                          </p>
                        </div>
                        <h3
                          style={{
                            fontFamily: "'Cinzel', serif",
                            color: "var(--culturae-ink)",
                            fontSize: "0.95rem",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {region.displayName}
                        </h3>
                        <p
                          className="italic mt-0.5"
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            color: "var(--culturae-sepia)",
                            fontSize: "0.8rem",
                          }}
                        >
                          &ldquo;{region.latinPhrase}&rdquo;
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-3 mt-1">
                        <motion.div
                          role="button"
                          tabIndex={0}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(regionId);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.stopPropagation();
                              handleRemove(regionId);
                            }
                          }}
                          className="w-7 h-7 rounded-full bg-c-sepia/10 flex items-center justify-center hover:bg-destructive/20 transition-colors cursor-pointer"
                          title="Remove from journal"
                        >
                          <Trash2 size={13} className="text-c-sepia/60" />
                        </motion.div>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-c-sepia/50"
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12">
                            <path
                              d="M3 4.5L6 7.5L9 4.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </motion.div>
                      </div>
                    </button>

                    {/* Expanded content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 border-t border-c-gold/15 pt-3">
                            <p
                              className="italic mb-3"
                              style={{
                                fontFamily: "'Cormorant Garamond', serif",
                                color: "var(--culturae-sepia-light)",
                                fontSize: "0.8rem",
                              }}
                            >
                              {region.latinTranslation}
                            </p>

                            <div className="mb-3">
                              <p
                                style={{
                                  fontFamily: "'Cinzel', serif",
                                  color: "var(--culturae-sepia)",
                                  fontSize: "0.7rem",
                                  marginBottom: "0.2rem",
                                  letterSpacing: "0.05em",
                                }}
                              >
                                Signature Dish
                              </p>
                              <p
                                style={{
                                  fontFamily: "Arial, sans-serif",
                                  color: "var(--culturae-ink)",
                                  fontSize: "0.78rem",
                                  lineHeight: 1.5,
                                }}
                              >
                                {region.signatureDish}
                              </p>
                            </div>

                            <div className="mb-3">
                              <p
                                style={{
                                  fontFamily: "'Cinzel', serif",
                                  color: "var(--culturae-sepia)",
                                  fontSize: "0.7rem",
                                  marginBottom: "0.2rem",
                                  letterSpacing: "0.05em",
                                }}
                              >
                                Musical Heritage
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {region.signatureGenres.map((g) => (
                                  <span
                                    key={g}
                                    className="px-1.5 py-0.5 rounded bg-c-sepia/8 border border-c-sepia/15"
                                    style={{
                                      fontFamily: "Arial, sans-serif",
                                      fontSize: "0.65rem",
                                      color: "var(--culturae-sepia)",
                                    }}
                                  >
                                    {g}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="mb-3">
                              <p
                                style={{
                                  fontFamily: "'Cinzel', serif",
                                  color: "var(--culturae-sepia)",
                                  fontSize: "0.7rem",
                                  marginBottom: "0.2rem",
                                  letterSpacing: "0.05em",
                                }}
                              >
                                Your Bridge
                              </p>
                              <p
                                className="italic"
                                style={{
                                  fontFamily: "'Cormorant Garamond', serif",
                                  color: "var(--culturae-ink)",
                                  fontSize: "0.85rem",
                                  lineHeight: 1.5,
                                }}
                              >
                                {region.acquisitionBridge}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-1">
                              {region.personalityMatch.map((t) => (
                                <span
                                  key={t}
                                  className="px-1.5 py-0.5 rounded-full bg-c-gold-light/12 border border-c-gold-light/25"
                                  style={{
                                    fontFamily: "Arial, sans-serif",
                                    fontSize: "0.6rem",
                                    color: "var(--culturae-gold)",
                                  }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}