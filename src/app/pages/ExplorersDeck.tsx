import { useState, useCallback, useMemo, forwardRef, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "motion/react";
import { Home } from "lucide-react";
import { ATLAS_REGIONS, ALL_REGION_IDS, type AtlasRegion } from "../data/atlasData";
import { toRomanNumerals } from "../utils/localStorage";
import { getStorageItem, setStorageItem } from "../utils/localStorage";
import { playClick, playSuccess, playTransition } from "../utils/sounds";
import { useLivingEcosystem } from "../components/LivingEcosystemProvider";
import { useWindowSize } from "../hooks/useWindowSize";

const JOURNAL_KEY = "culturae_journal";
const SWIPE_THRESHOLD = 120;
const BASE_CARD_W = 380;
const BASE_CARD_H = 520;

// Shuffle utility
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Ghost Quill Cursor SVG ───
const QuillCursor = ({ name, duration, path }: { name: string; duration: number; path: { x: number[]; y: number[] } }) => (
  <motion.div
    className="absolute pointer-events-none"
    style={{ zIndex: 5 }}
    animate={{ x: path.x, y: path.y }}
    transition={{ duration, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
  >
    <svg width="15" height="22" viewBox="0 0 15 22" fill="none" opacity="0.25">
      <path
        d="M7.5 0C7.5 0 2 8 2 14c0 3 2 6 5.5 7.5C11 20 13 17 13 14 13 8 7.5 0 7.5 0z"
        fill="var(--culturae-gold-light)"
      />
      <path d="M7.5 14v8" stroke="var(--culturae-gold-light)" strokeWidth="0.8" />
    </svg>
    <span
      className="block text-center mt-0.5"
      style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "9px", color: "var(--culturae-gold-light)", opacity: 0.6 }}
    >
      {name}
    </span>
  </motion.div>
);

// ─── Ink Splash SVG overlay ───
const InkSplash = () => (
  <motion.div
    className="absolute inset-0 flex items-center justify-center pointer-events-none"
    initial={{ scale: 0.3, opacity: 1 }}
    animate={{ scale: 2.5, opacity: 0 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <circle cx="100" cy="100" r="40" fill="var(--culturae-ink)" opacity="0.7" />
      <ellipse cx="130" cy="80" rx="25" ry="15" fill="var(--culturae-ink)" opacity="0.5" transform="rotate(20 130 80)" />
      <ellipse cx="65" cy="120" rx="20" ry="12" fill="var(--culturae-ink)" opacity="0.5" transform="rotate(-30 65 120)" />
      <circle cx="140" cy="130" r="12" fill="var(--culturae-ink)" opacity="0.4" />
      <circle cx="70" cy="70" r="10" fill="var(--culturae-ink)" opacity="0.4" />
    </svg>
  </motion.div>
);

// ─── Single Deck Card ───
interface DeckCardProps {
  region: AtlasRegion;
  isActive: boolean;
  stackIndex: number; // 0=top, 1=second, 2=third
  onSwipe: (direction: "left" | "right") => void;
  isFirstCard: boolean;
  total: number;
  currentIndex: number;
  cardWidth: number;
  cardHeight: number;
}

const DeckCard = forwardRef<HTMLDivElement, DeckCardProps>(function DeckCard({ region, isActive, stackIndex, onSwipe, isFirstCard, total, currentIndex, cardWidth, cardHeight }, ref) {
  const x = useMotionValue(0);
  const rotateZ = useTransform(x, [-200, 0, 200], [-18, 0, 18]);
  const skewX = useTransform(x, [-200, 0, 200], [-6, 0, 6]);
  const [showSplash, setShowSplash] = useState(false);

  const isAntarctica = region.id === "antarctica";

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (Math.abs(info.offset.x) >= SWIPE_THRESHOLD) {
      onSwipe(info.offset.x > 0 ? "right" : "left");
    }
  };

  const scale = 1 - stackIndex * 0.05;
  const yOffset = stackIndex * 8;

  const borderColor = isAntarctica ? "var(--culturae-frost)" : "var(--culturae-card-border)";
  const cardBg = isAntarctica ? "#f0f7fc" : "var(--culturae-card-bg)";

  return (
    <motion.div
      ref={ref}
      className="absolute"
      style={{
        width: cardWidth,
        zIndex: 10 - stackIndex,
        perspective: "1000px",
      }}
      initial={{ scale, y: yOffset, opacity: stackIndex > 2 ? 0 : 1 }}
      animate={{ scale, y: yOffset, opacity: stackIndex > 2 ? 0 : 1 }}
      exit={
        x.get() > 0
          ? { x: 600, rotateZ: 25, opacity: 0, transition: { duration: 0.4 } }
          : { x: -600, rotateZ: -25, opacity: 0, filter: "blur(6px) grayscale(100%)", transition: { duration: 0.5 } }
      }
    >
      <motion.div
        drag={isActive ? "x" : false}
        dragElastic={isAntarctica ? 0.04 : 0.12}
        dragConstraints={{ left: -300, right: 300 }}
        onDragEnd={isActive ? handleDragEnd : undefined}
        style={{
          x: isActive ? x : 0,
          rotateZ: isActive ? rotateZ : 0,
          skewX: isActive ? skewX : 0,
          cursor: isActive ? "grab" : "default",
        }}
        whileDrag={{ cursor: "grabbing" }}
        className="rounded-lg shadow-2xl overflow-hidden relative select-none"
        initial={false}
      >
        {/* Card body */}
        <div
          className="relative flex flex-col"
          style={{
            width: cardWidth,
            height: cardHeight,
            background: cardBg,
            border: `2px solid ${borderColor}`,
            borderRadius: 8,
          }}
        >
          {/* Antarctica frost overlay */}
          {isAntarctica && (
            <div
              className="absolute inset-0 pointer-events-none rounded-lg"
              style={{
                background: "repeating-radial-gradient(circle at 30% 40%, rgba(255,255,255,0.08) 0px, transparent 12px), repeating-radial-gradient(circle at 70% 60%, rgba(255,255,255,0.08) 0px, transparent 10px)",
                zIndex: 1,
              }}
            />
          )}

          {/* Scrollable card content */}
          <div className="relative flex flex-col flex-1 overflow-y-auto p-6 pb-4" style={{ zIndex: 2 }}>
            {/* Region name */}
            <h2
              className="text-center mb-1 flex-shrink-0"
              style={{ fontFamily: "'Cinzel', serif", fontSize: "22px", color: "var(--culturae-ink)", letterSpacing: "0.06em" }}
            >
              {region.displayName}
            </h2>

            {/* Continent + direction tag */}
            <p
              className="text-center mb-3 flex-shrink-0"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: "13px", color: "var(--culturae-sepia)", opacity: 0.7 }}
            >
              {region.continent} &middot; {region.direction.charAt(0).toUpperCase() + region.direction.slice(1)}
            </p>

            {/* Divider */}
            <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-c-gold-light/40 to-transparent mb-3 flex-shrink-0" />

            {/* Latin phrase */}
            <p
              className="text-center mb-3 px-4 flex-shrink-0"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: "14px", color: "var(--culturae-gold-light)", letterSpacing: "0.04em" }}
            >
              &ldquo;{region.latinPhrase}&rdquo;
            </p>

            {/* Iconic instrument */}
            <div className="flex items-start gap-2 mb-3 px-2 flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--culturae-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <p
                className="leading-snug"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-card-border)", fontSize: "11px" }}
              >
                {region.iconicInstrument}
              </p>
            </div>

            {/* Personality traits */}
            <div className="flex flex-wrap gap-1.5 justify-center mb-3 flex-shrink-0">
              {region.personalityMatch.map((trait) => (
                <span
                  key={trait}
                  className="px-2 py-0.5 rounded-full"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "9px",
                    color: isAntarctica ? "#4a7a9e" : "var(--culturae-gold)",
                    background: isAntarctica ? "rgba(168,212,245,0.25)" : "rgba(196,149,42,0.12)",
                    border: `1px solid ${isAntarctica ? "rgba(168,212,245,0.4)" : "rgba(196,149,42,0.25)"}`,
                    letterSpacing: "0.03em",
                  }}
                >
                  {trait}
                </span>
              ))}
            </div>

            {/* Flavor snippet */}
            <p
              className="text-center px-4 leading-relaxed flex-shrink-0"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", color: "var(--culturae-sepia)", opacity: 0.8, fontSize: "11px" }}
            >
              {region.acquisitionBridge}
            </p>
          </div>
        </div>

        {/* Ink splash overlay on swipe right */}
        <AnimatePresence>
          {showSplash && <InkSplash />}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
});

DeckCard.displayName = "DeckCard";

// ─── Main ExplorersDeck Page ───
export function ExplorersDeck() {
  const navigate = useNavigate();
  const { pulseLedger, addLiveEntry } = useLivingEcosystem();
  const [isExiting, setIsExiting] = useState(false);

  // Shuffled deck of all 25 region IDs
  const [deck, setDeck] = useState<string[]>(() => shuffle(ALL_REGION_IDS));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scribed, setScribed] = useState<string[]>([]);
  const [castAside, setCastAside] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const isComplete = currentIndex >= deck.length;
  const totalCards = deck.length;

  const pendingPath = useRef<string | null>(null);

  const handleNavigate = (path: string) => {
    playClick();
    pendingPath.current = path;
    setIsExiting(true);
  };

  const handleExitComplete = () => {
    if (pendingPath.current) {
      navigate(pendingPath.current);
      pendingPath.current = null;
    }
  };

  const saveToJournal = useCallback((regionId: string) => {
    const journal = getStorageItem<string[]>(JOURNAL_KEY, []);
    if (!journal.includes(regionId)) {
      const updated = [...journal, regionId];
      setStorageItem(JOURNAL_KEY, updated);
      window.dispatchEvent(new CustomEvent("culturae-data-update"));
      pulseLedger();
    }
  }, [pulseLedger]);

  const handleSwipe = useCallback((direction: "left" | "right") => {
    const regionId = deck[currentIndex];

    if (direction === "right") {
      playSuccess();
      saveToJournal(regionId);
      setScribed((p) => [...p, regionId]);
      setConfirmation("Inscribed to Journal");
      addLiveEntry({ text: `Scribed: ${ATLAS_REGIONS[regionId]?.displayName}`, icon: "star" });
    } else {
      playTransition();
      setCastAside((p) => [...p, regionId]);
      addLiveEntry({ text: `Cast aside: ${ATLAS_REGIONS[regionId]?.displayName}`, icon: "map" });
    }

    // Advance immediately — AnimatePresence handles exit animation via onExitComplete
    setCurrentIndex((p) => p + 1);
  }, [currentIndex, deck, saveToJournal, addLiveEntry]);

  // Clear confirmation after exit animation completes (replaces setTimeout)
  const handleCardExitComplete = useCallback(() => {
    setConfirmation(null);
  }, []);

  const resetDeck = () => {
    playClick();
    setDeck(shuffle(ALL_REGION_IDS));
    setCurrentIndex(0);
    setScribed([]);
    setCastAside([]);
    setConfirmation(null);
  };

  // Visible stack (top 3)
  const visibleCards = useMemo(() => {
    const cards: { regionId: string; stackIndex: number }[] = [];
    for (let i = 0; i < 3 && currentIndex + i < deck.length; i++) {
      cards.push({ regionId: deck[currentIndex + i], stackIndex: i });
    }
    return cards;
  }, [currentIndex, deck]);

  const { width } = useWindowSize();
  const deckScale = Math.min(1, (width - 40) / 420);

  // Responsive card dimensions (Prompt 3)
  const cardWidth = Math.min(BASE_CARD_W, Math.max(280, width - 60));
  const cardHeight = Math.round(cardWidth * (BASE_CARD_H / BASE_CARD_W));

  return (
    <div
      className="min-h-screen h-screen w-full flex flex-col items-center relative overflow-hidden"
      style={{ background: "transparent" }}
    >
      {/* Glow animation for side labels */}
      <style>{`
        @keyframes hint-glow {
          0%, 100% { text-shadow: 0 0 6px rgba(196,149,42,0.5), 0 0 12px rgba(196,149,42,0.2); opacity: 0.6; }
          50% { text-shadow: 0 0 12px rgba(196,149,42,0.8), 0 0 24px rgba(196,149,42,0.4); opacity: 0.9; }
        }
        .swipe-hint-glow { animation: hint-glow 3s ease-in-out infinite; }
      `}</style>

      {/* Exit cover */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        onAnimationComplete={handleExitComplete}
        className="fixed inset-0 pointer-events-none"
        style={{ background: "var(--culturae-cover)", zIndex: 200 }}
      />

      {/* Navigation */}
      <div className="absolute top-6 left-6 z-50">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigate("/")}
          className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors"
        >
          <Home size={18} className="text-c-sepia" />
        </motion.button>
      </div>

      {/* Title */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-center mt-16 mb-2 relative z-10"
      >
        <h1
          className="text-4xl mb-1"
          style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.1em", fontWeight: 700 }}
        >
          The Explorer&rsquo;s Deck
        </h1>
        {!isComplete && (
          <p
            style={{ fontFamily: "'Cinzel', serif", fontSize: "12px", color: "var(--culturae-gold)", letterSpacing: "0.1em" }}
          >
            Scroll {toRomanNumerals(currentIndex + 1)} of {toRomanNumerals(totalCards)}
          </p>
        )}
      </motion.div>

      {/* Main deck area */}
      <div
        className="flex-1 relative flex items-center justify-center w-full"
        style={{ perspective: "1000px", transform: `scale(${deckScale})`, transformOrigin: "center center" }}
      >
        {/* Ancestral Echoes — Ghost Quills */}
        <QuillCursor
          name="Scribe Isabella"
          duration={14}
          path={{ x: [50, 300, 150, 400, 50], y: [80, 40, 120, 60, 80] }}
        />
        <QuillCursor
          name="Explorer Marco"
          duration={18}
          path={{ x: [-100, 50, -50, 100, -100], y: [200, 250, 180, 280, 200] }}
        />
        <QuillCursor
          name="Scholar Yuki"
          duration={22}
          path={{ x: [100, -50, 200, 0, 100], y: [350, 380, 340, 400, 350] }}
        />

        {/* Inscribed confirmation */}
        <AnimatePresence>
          {confirmation && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute top-4 z-50"
            >
              <span
                className="px-6 py-2 bg-c-parchment border-2 border-c-gold-light/40 rounded-lg shadow-xl"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", color: "var(--culturae-gold)", fontSize: "14px" }}
              >
                {confirmation}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card stack or completion */}
        {!isComplete ? (
          <>
            {/* Swipe hint labels — positioned outside the cards */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              className="absolute top-1/2 -translate-y-1/2 pointer-events-none z-20 flex items-center gap-1.5"
              style={{ right: "calc(50% + 210px)" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--culturae-gold-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="swipe-hint-glow">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span
                className="swipe-hint-glow"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "12px", color: "var(--culturae-gold-light)", letterSpacing: "0.05em" }}
              >
                Cast Aside
              </span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              className="absolute top-1/2 -translate-y-1/2 pointer-events-none z-20 flex items-center gap-1.5"
              style={{ left: "calc(50% + 210px)" }}
            >
              <span
                className="swipe-hint-glow"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "12px", color: "var(--culturae-gold-light)", letterSpacing: "0.05em" }}
              >
                Scribe to Journal
              </span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--culturae-gold-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="swipe-hint-glow">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.div>
            <AnimatePresence mode="popLayout" onExitComplete={handleCardExitComplete}>
              {visibleCards.map(({ regionId, stackIndex }) => {
                const region = ATLAS_REGIONS[regionId];
                if (!region) return null;
                return (
                  <DeckCard
                    key={regionId}
                    region={region}
                    isActive={stackIndex === 0}
                    stackIndex={stackIndex}
                    onSwipe={handleSwipe}
                    isFirstCard={currentIndex === 0 && stackIndex === 0}
                    total={totalCards}
                    currentIndex={currentIndex}
                    cardWidth={cardWidth}
                    cardHeight={cardHeight}
                  />
                );
              })}
            </AnimatePresence>
          </>
        ) : (
          /* Completion Screen */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="text-center px-6 max-w-lg"
          >
            <h2
              className="text-2xl md:text-3xl mb-6"
              style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)", letterSpacing: "0.06em", lineHeight: 1.4 }}
            >
              The Deck is Exhausted &mdash; Your Chronicle Awaits
            </h2>

            <div className="flex justify-center gap-12 mb-8">
              <div className="text-center">
                <p
                  className="text-3xl font-bold"
                  style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold)" }}
                >
                  {scribed.length}
                </p>
                <p
                  className="text-xs"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", color: "var(--culturae-sepia)" }}
                >
                  Scribed
                </p>
              </div>
              <div className="w-px bg-c-sepia/20" />
              <div className="text-center">
                <p
                  className="text-3xl font-bold"
                  style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-sepia)", opacity: 0.5 }}
                >
                  {castAside.length}
                </p>
                <p
                  className="text-xs"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", color: "var(--culturae-sepia)" }}
                >
                  Cast Aside
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNavigate("/atlas")}
                className="px-6 py-3 bg-c-gold border-2 border-c-gold-dark rounded-lg shadow-xl text-c-parchment hover:bg-c-gold-dark transition-colors"
                style={{ fontFamily: "'Cinzel', serif", fontSize: "0.85rem", letterSpacing: "0.04em" }}
              >
                Return to the Atlas
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetDeck}
                className="px-6 py-3 bg-c-parchment-dark border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
                style={{ fontFamily: "'Cinzel', serif", fontSize: "0.85rem", color: "var(--culturae-sepia)", letterSpacing: "0.04em" }}
              >
                Explore Again
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Bottom hint */}
      {!isComplete && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 2 }}
          className="pb-6 relative z-10"
        >
          <p
            className="text-xs italic"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)" }}
          >
            Drag the vellum to decide its fate
          </p>
        </motion.div>
      )}
    </div>
  );
}