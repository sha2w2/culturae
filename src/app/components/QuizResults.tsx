import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Music, Utensils, RefreshCw, Compass } from "lucide-react";
import { useNavigate } from "react-router";
import { COUNTRY_TO_REGION, ATLAS_REGIONS } from "../data/atlasData";
import { playClick, playReveal, playSuccess } from "../utils/sounds";
import { useLivingEcosystem } from "./LivingEcosystemProvider";
import { getStorageItem, setStorageItem } from "../utils/localStorage";

// ─── Scholar's Contradiction (Prompt 5) ───
const CONTRADICTIONS: Record<string, { latin: string; insight: string; regionId: string }> = {
  "mellow|intense": { latin: "Concordia Discors", insight: "You contain the stillness of deep water and the fury of its storm", regionId: "africa-west" },
  "intense|mellow": { latin: "Concordia Discors", insight: "You contain the stillness of deep water and the fury of its storm", regionId: "africa-west" },
  "sophisticated|unpretentious": { latin: "Humilis Sapientia", insight: "You seek refinement yet are most alive in simplicity", regionId: "europe-south" },
  "unpretentious|sophisticated": { latin: "Humilis Sapientia", insight: "You seek refinement yet are most alive in simplicity", regionId: "europe-south" },
  "adventurous|disciplined": { latin: "Audax Moderatio", insight: "You crave the unknown yet are most powerful with a map in hand", regionId: "asia-east" },
  "disciplined|adventurous": { latin: "Audax Moderatio", insight: "You crave the unknown yet are most powerful with a map in hand", regionId: "asia-east" },
  "nurturing|bold": { latin: "Fortis Caritas", insight: "You build shelter for others yet burn brightest in open fire", regionId: "samerica-west" },
  "bold|nurturing": { latin: "Fortis Caritas", insight: "You build shelter for others yet burn brightest in open fire", regionId: "samerica-west" },
  "contemporary|mellow": { latin: "Ratio et Passio", insight: "Reason and passion wage their ancient war within you", regionId: "namerica-east" },
  "mellow|contemporary": { latin: "Ratio et Passio", insight: "Reason and passion wage their ancient war within you", regionId: "namerica-east" },
};

type RankedResult = {
  key: string;
  score: number;
  percentage: number;
  result: {
    title: string;
    latin: string;
    description: string;
    culturalOrigin: string;
    recommendation: string;
  };
};

interface QuizResultsProps {
  rankedResults: RankedResult[];
  type: "music" | "food";
  onRestart: () => void;
  onClose: () => void;
}

export function QuizResults({ rankedResults, type, onRestart, onClose }: QuizResultsProps) {
  const navigate = useNavigate();
  const { panToRegions, pulseLedger } = useLivingEcosystem();
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const [showOtherProfiles, setShowOtherProfiles] = useState(false);
  const [regionPopup, setRegionPopup] = useState<{ country: string; regionId: string } | null>(null);
  const [showJourneyPrompt, setShowJourneyPrompt] = useState(false);

  // Show guided journey prompt after quiz (Prompt 4)
  useEffect(() => {
    const prompted = getStorageItem<boolean>("culturae_quiz_prompted", false);
    if (!prompted && rankedResults.length > 0) {
      const timer = setTimeout(() => setShowJourneyPrompt(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [rankedResults]);

  // Scholar's Contradiction (Prompt 5)
  const contradiction = useMemo(() => {
    if (rankedResults.length < 2) return null;
    // Check 1st+2nd, 1st+3rd
    const pairs = [
      [rankedResults[0]?.key, rankedResults[1]?.key],
      rankedResults.length > 2 ? [rankedResults[0]?.key, rankedResults[2]?.key] : null,
    ].filter(Boolean) as string[][];
    for (const [a, b] of pairs) {
      const key = `${a}|${b}`;
      if (CONTRADICTIONS[key]) return CONTRADICTIONS[key];
    }
    return null;
  }, [rankedResults]);

  const handleJourneyToAtlas = () => {
    playClick();
    setStorageItem("culturae_quiz_prompted", true);
    const dominant = rankedResults[0];
    const countries = dominant.result.culturalOrigin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean);
    const regionId = countries.map(c => COUNTRY_TO_REGION[c]).find(Boolean) || "";
    navigate(`/atlas${regionId ? `?highlight=${regionId}` : ""}`);
  };

  // Pan the living map background to the dominant result's cultural regions
  useEffect(() => {
    if (rankedResults.length === 0) return;
    const dominant = rankedResults[0];
    const countries = dominant.result.culturalOrigin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean);
    const regionIds = countries
      .map(c => COUNTRY_TO_REGION[c])
      .filter(Boolean) as string[];
    if (regionIds.length > 0) {
      panToRegions(regionIds);
      pulseLedger();
    }
  }, [rankedResults, panToRegions, pulseLedger]);

  // Parse culturalOrigin string into clickable country segments
  const parseCountries = (origin: string) => {
    return origin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean);
  };

  const handleCountryClick = (country: string) => {
    const regionId = COUNTRY_TO_REGION[country];
    if (regionId && ATLAS_REGIONS[regionId]) {
      setRegionPopup({ country, regionId });
    }
  };

  const handleConfirmRegionView = () => {
    if (regionPopup) {
      navigate(`/atlas?highlight=${regionPopup.regionId}`);
    }
  };

  // Determine dominant traits (those with the highest percentage)
  const { dominantTraits, otherTraits } = useMemo(() => {
    if (rankedResults.length === 0) return { dominantTraits: [], otherTraits: [] };
    
    const maxPercentage = rankedResults[0].percentage;
    const dominant = rankedResults.filter(r => r.percentage === maxPercentage);
    const others = rankedResults.filter(r => r.percentage < maxPercentage);
    
    return { dominantTraits: dominant, otherTraits: others };
  }, [rankedResults]);

  const selectedResult = rankedResults[selectedResultIndex];
  const hasTie = dominantTraits.length > 1;
  
  // Check if currently viewing a dominant trait
  const isViewingDominant = useMemo(() => {
    return dominantTraits.some(d => d.key === selectedResult?.key);
  }, [dominantTraits, selectedResult]);

  // Get other traits to show (all traits except the currently selected one)
  const otherTraitsToShow = useMemo(() => {
    return rankedResults.filter((_, idx) => idx !== selectedResultIndex);
  }, [rankedResults, selectedResultIndex]);

  // Generate tie message
  const tieMessage = useMemo(() => {
    if (!hasTie) return null;
    
    const count = dominantTraits.length;
    const titles = dominantTraits.map(t => t.result.title);
    
    if (count === 2) {
      return `${titles[0]} (${dominantTraits[0].percentage}%) & ${titles[1]} (${dominantTraits[1].percentage}%)—the duality!`;
    } else if (count === 3) {
      return `${titles[0]} (${dominantTraits[0].percentage}%), ${titles[1]} (${dominantTraits[1].percentage}%) & ${titles[2]} (${dominantTraits[2].percentage}%)—a true triad!`;
    } else if (count === 4) {
      return `${titles[0]} (${dominantTraits[0].percentage}%), ${titles[1]} (${dominantTraits[1].percentage}%), ${titles[2]} (${dominantTraits[2].percentage}%) & ${titles[3]} (${dominantTraits[3].percentage}%)—a full quartet!`;
    } else if (count === 5) {
      return `Ultimate Quintality! ${titles[0]}, ${titles[1]}, ${titles[2]}, ${titles[3]} & ${titles[4]} are all your dominants!`;
    }
    return null;
  }, [hasTie, dominantTraits]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full h-full text-center flex flex-col justify-center overflow-y-auto px-4"
    >
      <div className="mb-4 flex justify-center">
        <div className="w-16 h-16 rounded-full bg-c-gold-light/20 flex items-center justify-center border-2 border-c-gold-light/40 shadow-xl">
          {type === "music" ? (
            <Music className="text-c-gold" size={24} />
          ) : (
            <Utensils className="text-c-gold" size={24} />
          )}
        </div>
      </div>

      <span className="text-[8px] uppercase tracking-[0.3em] text-c-gold block mb-3 font-serif font-bold">
        The Scale has Decided
      </span>

      {/* Scholar's Contradiction — appears when top traits are opposites */}
      {contradiction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="max-w-lg mx-auto mb-6 p-5 bg-c-parchment-dark border-2 border-c-gold-light/30 rounded-xl shadow-lg"
        >
          {/* Ornate divider */}
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-c-gold-light/40 to-transparent" />
            <span className="text-[8px] uppercase tracking-[0.2em] font-serif text-c-gold-light">Scholar&rsquo;s Contradiction</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-c-gold-light/40 to-transparent" />
          </div>
          <h4
            className="text-xl text-center mb-2"
            style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold-light)", letterSpacing: "0.06em" }}
          >
            {contradiction.latin}
          </h4>
          <p
            className="text-sm text-center italic leading-relaxed mb-3"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-warm)" }}
          >
            &ldquo;{contradiction.insight}&rdquo;
          </p>
          <p
            className="text-xs text-center mb-3"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", opacity: 0.8 }}
          >
            One region holds both truths: <strong>{ATLAS_REGIONS[contradiction.regionId]?.displayName}</strong>
          </p>
          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { playClick(); navigate(`/atlas?highlight=${contradiction.regionId}`); }}
              className="flex items-center gap-2 px-5 py-2 bg-c-gold-light/20 border border-c-gold-light/40 rounded-lg hover:bg-c-gold-light/30 transition-colors"
              style={{ fontFamily: "'Cinzel', serif", fontSize: "0.75rem", color: "var(--culturae-gold)", letterSpacing: "0.04em" }}
            >
              <Compass size={14} />
              Discover this Region
            </motion.button>
          </div>
        </motion.div>
      )}

      {!hasTie ? (
        // Single Dominant Trait Display
        <>
          <div className="mb-4">
            <h2 className="text-[10px] font-serif text-c-sepia italic mb-1">
              &ldquo;{selectedResult.result.latin}&rdquo;
            </h2>
            <h3 className="text-2xl font-serif text-c-ink font-bold tracking-tight">
              {selectedResult.result.title} ({selectedResult.percentage}%)
            </h3>
            {!isViewingDominant && (
              <p className="text-[9px] uppercase tracking-widest text-c-gold mt-1 font-serif">
                Exploring Secondary Profile
              </p>
            )}
          </div>

          {/* All 5 Results with Percentages - Only show when viewing dominant */}
          {isViewingDominant && (
            <div className="mb-4 text-left max-w-md mx-auto">
              {rankedResults.slice(1).map((item, idx) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                  className="mb-1"
                >
                  <p className="text-xs font-serif text-c-sepia/70">
                    {item.result.title} ({item.percentage}%)
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          {/* Selected Result Details */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedResultIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-lg mx-auto p-4 border-y border-c-sepia/20 mb-4"
            >
              <p className="text-sm font-serif text-c-warm italic leading-relaxed">
                {selectedResult?.result?.description}
              </p>
              <div className="mt-3 pt-3 border-t border-c-sepia/10">
                <span className="text-[8px] uppercase tracking-widest text-c-sepia/60 block mb-1">
                  Cultural Origin
                </span>
                <p className="font-serif text-xs text-c-sepia font-bold">
                  {parseCountries(selectedResult?.result?.culturalOrigin ?? "").map((country, i, arr) => {
                    const hasRegion = !!COUNTRY_TO_REGION[country];
                    return (
                      <span key={country}>
                        {hasRegion ? (
                          <span
                            className="cursor-pointer underline decoration-c-gold/40 underline-offset-2 hover:text-c-gold hover:decoration-c-gold transition-colors"
                            onClick={() => handleCountryClick(country)}
                          >
                            {country}
                          </span>
                        ) : (
                          <span>{country}</span>
                        )}
                        {i < arr.length - 1 && <span className="mx-1 text-c-sepia/40">•</span>}
                      </span>
                    );
                  })}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mb-4">
            <span className="text-[8px] uppercase tracking-widest text-c-sepia/60 block mb-2">
              Your Discovery
            </span>
            <p className="text-sm font-serif text-c-ink font-bold underline decoration-c-ink/20 underline-offset-4 leading-relaxed">
              {selectedResult?.result?.recommendation}
            </p>
          </div>

          {/* Navigation Buttons */}
          {otherTraitsToShow.length > 0 && (
            <div className="mb-4">
              <button
                onClick={() => setShowOtherProfiles(!showOtherProfiles)}
                className="px-5 py-2 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg font-serif text-xs text-c-sepia hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all shadow-md"
              >
                {showOtherProfiles ? "Hide Other Profiles" : "Explore Your Other Profiles"}
              </button>

              <AnimatePresence>
                {showOtherProfiles && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 flex flex-wrap gap-2 justify-center"
                  >
                    {/* Show "View Your Dominant" button if viewing a non-dominant trait */}
                    {!isViewingDominant && (
                      <button
                        onClick={() => {
                          setSelectedResultIndex(0);
                          setShowOtherProfiles(false);
                        }}
                        className="px-3 py-1.5 rounded-lg font-serif text-xs bg-c-gold text-c-parchment border-2 border-c-gold hover:bg-c-gold-dark transition-all shadow-md font-bold"
                      >
                        View Your Dominant
                      </button>
                    )}
                    
                    {/* Show all other traits */}
                    {otherTraitsToShow.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => {
                          const fullIndex = rankedResults.findIndex(r => r.key === item.key);
                          setSelectedResultIndex(fullIndex);
                          setShowOtherProfiles(false);
                        }}
                        className="px-3 py-1.5 rounded-lg font-serif text-xs bg-c-parchment-dark text-c-sepia border-2 border-c-sepia/20 hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all shadow-md"
                      >
                        {item.result.title} ({item.percentage}%)
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </>
      ) : (
        // Multiple Dominant Traits (Tie) Display
        <>
          {/* Show tie message only when viewing a dominant trait */}
          {isViewingDominant ? (
            <>
              <div className="mb-4">
                <h3 className="text-lg font-serif text-c-ink font-bold tracking-tight leading-relaxed px-4">
                  {tieMessage}
                </h3>
              </div>

              <p className="text-xs font-serif text-c-sepia italic mb-4">
                which trait will you dive into?
              </p>

              {/* Clickable Underlined Trait Buttons */}
              <div className="mb-4 flex flex-wrap gap-2 justify-center">
                {dominantTraits.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      const fullIndex = rankedResults.findIndex(r => r.key === item.key);
                      setSelectedResultIndex(fullIndex);
                    }}
                    className={`px-4 py-1.5 font-serif text-sm underline decoration-2 underline-offset-4 transition-all ${
                      selectedResultIndex === rankedResults.findIndex(r => r.key === item.key)
                        ? "text-c-quiz-red decoration-c-quiz-red font-bold"
                        : "text-c-sepia decoration-c-sepia/50 hover:text-c-quiz-red hover:decoration-c-quiz-red"
                    }`}
                  >
                    {item.result.title}
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Show individual trait heading when viewing non-dominant */
            <div className="mb-4">
              <h2 className="text-[10px] font-serif text-c-sepia italic mb-1">
                &ldquo;{selectedResult.result.latin}&rdquo;
              </h2>
              <h3 className="text-2xl font-serif text-c-ink font-bold tracking-tight">
                {selectedResult.result.title} ({selectedResult.percentage}%)
              </h3>
              <p className="text-[9px] uppercase tracking-widest text-c-gold mt-1 font-serif">
                Exploring Secondary Profile
              </p>
            </div>
          )}

          {/* Selected Result Details */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedResultIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-lg mx-auto p-4 border-y border-c-sepia/20 mb-4"
            >
              {isViewingDominant && (
                <h4 className="text-[10px] font-serif text-c-sepia italic mb-2">
                  &ldquo;{selectedResult?.result?.latin}&rdquo;
                </h4>
              )}
              <p className="text-sm font-serif text-c-warm italic leading-relaxed">
                {selectedResult?.result?.description}
              </p>
              <div className="mt-3 pt-3 border-t border-c-sepia/10">
                <span className="text-[8px] uppercase tracking-widest text-c-sepia/60 block mb-1">
                  Cultural Origin
                </span>
                <p className="font-serif text-xs text-c-sepia font-bold">
                  {parseCountries(selectedResult?.result?.culturalOrigin ?? "").map((country, i, arr) => {
                    const hasRegion = !!COUNTRY_TO_REGION[country];
                    return (
                      <span key={country}>
                        {hasRegion ? (
                          <span
                            className="cursor-pointer underline decoration-c-gold/40 underline-offset-2 hover:text-c-gold hover:decoration-c-gold transition-colors"
                            onClick={() => handleCountryClick(country)}
                          >
                            {country}
                          </span>
                        ) : (
                          <span>{country}</span>
                        )}
                        {i < arr.length - 1 && <span className="mx-1 text-c-sepia/40">•</span>}
                      </span>
                    );
                  })}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mb-4">
            <span className="text-[8px] uppercase tracking-widest text-c-sepia/60 block mb-2">
              Your Discovery
            </span>
            <p className="text-sm font-serif text-c-ink font-bold underline decoration-c-ink/20 underline-offset-4 leading-relaxed">
              {selectedResult?.result?.recommendation}
            </p>
          </div>

          {/* Navigation - Show other profiles */}
          {otherTraitsToShow.length > 0 && (
            <div className="mb-4">
              <button
                onClick={() => setShowOtherProfiles(!showOtherProfiles)}
                className="px-5 py-2 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg font-serif text-xs text-c-sepia hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all shadow-md"
              >
                {showOtherProfiles ? "Hide Other Profiles" : "Explore Your Other Profiles"}
              </button>

              <AnimatePresence>
                {showOtherProfiles && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 flex flex-wrap gap-2 justify-center"
                  >
                    {/* Show "View Your Dominant" button if viewing a non-dominant trait */}
                    {!isViewingDominant && (
                      <button
                        onClick={() => {
                          setSelectedResultIndex(0);
                          setShowOtherProfiles(false);
                        }}
                        className="px-3 py-1.5 rounded-lg font-serif text-xs bg-c-gold text-c-parchment border-2 border-c-gold hover:bg-c-gold-dark transition-all shadow-md font-bold"
                      >
                        View Your Dominants
                      </button>
                    )}
                    
                    {/* Show all other traits */}
                    {otherTraitsToShow.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => {
                          const fullIndex = rankedResults.findIndex(r => r.key === item.key);
                          setSelectedResultIndex(fullIndex);
                          setShowOtherProfiles(false);
                        }}
                        className="px-3 py-1.5 rounded-lg font-serif text-xs bg-c-parchment-dark text-c-sepia border-2 border-c-sepia/20 hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all shadow-md"
                      >
                        {item.result.title} ({item.percentage}%)
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row gap-3 justify-center items-center">
        <button
          onClick={() => { playClick(); onRestart(); }}
          className="flex items-center justify-center gap-2 px-6 py-2 bg-c-parchment-dark border-2 border-c-sepia/20 rounded-lg font-serif text-xs text-c-sepia hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all shadow-md group"
        >
          <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
          Begin Anew
        </button>
        <button
          onClick={() => { playSuccess(); onClose(); }}
          className="px-6 py-2 bg-c-sepia border-2 border-c-sepia rounded-lg font-serif text-xs text-c-parchment hover:bg-c-warm transition-all shadow-md"
        >
          Complete Journey
        </button>
      </div>

      {/* Region Popup */}
      <AnimatePresence>
        {regionPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setRegionPopup(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="bg-c-parchment p-8 rounded-xl shadow-2xl max-w-sm border-2 border-c-sepia/30 text-center"
              style={{
                backgroundImage: "url('https://www.transparenttextures.com/patterns/parchment.png')",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="w-12 h-12 mx-auto mb-4 rounded-full bg-c-atlas-blue/15 border-2 border-c-atlas-blue/30 flex items-center justify-center"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--culturae-atlas-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <h3
                className="mb-2"
                style={{
                  fontFamily: "'Cinzel', serif",
                  color: "var(--culturae-ink)",
                  fontSize: "1.1rem",
                  letterSpacing: "0.05em",
                }}
              >
                View this country&rsquo;s region?
              </h3>
              <p
                className="italic mb-1"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "var(--culturae-sepia)",
                  fontSize: "0.9rem",
                }}
              >
                {regionPopup.country}
              </p>
              <p
                className="mb-6"
                style={{
                  fontFamily: "Arial, sans-serif",
                  color: "var(--culturae-sepia-light)",
                  fontSize: "0.7rem",
                }}
              >
                {ATLAS_REGIONS[regionPopup.regionId]?.displayName} — {ATLAS_REGIONS[regionPopup.regionId]?.continent}
              </p>
              <div className="flex gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleConfirmRegionView}
                  className="px-6 py-2.5 bg-c-atlas-blue text-c-parchment border-2 border-c-atlas-blue-dark rounded-lg shadow-lg hover:bg-c-atlas-blue-dark transition-colors"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "0.8rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  Yes
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setRegionPopup(null)}
                  className="px-6 py-2.5 bg-c-parchment-dark text-c-sepia border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "0.8rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  No
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Journey Prompt */}
      <AnimatePresence>
        {showJourneyPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setShowJourneyPrompt(false)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="bg-c-parchment p-8 rounded-xl shadow-2xl max-w-sm border-2 border-c-sepia/30 text-center"
              style={{
                backgroundImage: "url('https://www.transparenttextures.com/patterns/parchment.png')",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="w-12 h-12 mx-auto mb-4 rounded-full bg-c-atlas-blue/15 border-2 border-c-atlas-blue/30 flex items-center justify-center"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--culturae-atlas-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <h3
                className="mb-2"
                style={{
                  fontFamily: "'Cinzel', serif",
                  color: "var(--culturae-ink)",
                  fontSize: "1.1rem",
                  letterSpacing: "0.05em",
                }}
              >
                Explore Your Dominant Region?
              </h3>
              <p
                className="italic mb-1"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "var(--culturae-sepia)",
                  fontSize: "0.9rem",
                }}
              >
                {rankedResults[0]?.result?.culturalOrigin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean)[0]}
              </p>
              <p
                className="mb-6"
                style={{
                  fontFamily: "Arial, sans-serif",
                  color: "var(--culturae-sepia-light)",
                  fontSize: "0.7rem",
                }}
              >
                {ATLAS_REGIONS[rankedResults[0]?.result?.culturalOrigin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean)[0]]?.displayName} — {ATLAS_REGIONS[rankedResults[0]?.result?.culturalOrigin.split(/\s*[•·]\s*/).map(c => c.trim()).filter(Boolean)[0]]?.continent}
              </p>
              <div className="flex gap-3 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleJourneyToAtlas}
                  className="px-6 py-2.5 bg-c-atlas-blue text-c-parchment border-2 border-c-atlas-blue-dark rounded-lg shadow-lg hover:bg-c-atlas-blue-dark transition-colors"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "0.8rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  Yes
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowJourneyPrompt(false)}
                  className="px-6 py-2.5 bg-c-parchment-dark text-c-sepia border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "0.8rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  No
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}