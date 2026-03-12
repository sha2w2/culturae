import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { getStorageItem, setStorageItem, STORAGE_KEYS } from "../utils/localStorage";
import { playClick } from "../utils/sounds";
import { useLivingEcosystem } from "../components/LivingEcosystemProvider";
import { useWindowSize } from "../hooks/useWindowSize";
import mapBg from "figma:asset/51e12ac9776401aa68bd544f9e7a40c5fd1c2ad3.png";

const bouncyEasing = [0.68, -0.55, 0.265, 1.55] as const;

import { MusicIcon, FoodIcon, FusionIcon, GalleryIcon, AtlasIcon, DeckIcon } from "../components/ThemeIcons";

export function Home() {
  const navigate = useNavigate();
  const { resetCamera } = useLivingEcosystem();
  const [animationsDone, setAnimationsDone] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const pendingPath = useRef<string | null>(null);
  const { width: windowWidth, height: windowHeight } = useWindowSize();

  // First-visit hint (Prompt 4)
  const [showMenuHint, setShowMenuHint] = useState(false);
  const shouldShowHint = useRef(false);

  useEffect(() => {
    const ambient = getStorageItem<boolean>(STORAGE_KEYS.AMBIENT, false);
    setAmbientEnabled(ambient);
    resetCamera();

    // Check if hint should be shown — actual display triggered by onAnimationComplete
    const initiated = getStorageItem<boolean>(STORAGE_KEYS.INITIATED, false);
    const hinted = getStorageItem<boolean>("culturae_menu_hinted", false);
    if (initiated && !hinted) {
      shouldShowHint.current = true;
    }
  }, []);

  // Show hint once menu animations complete (driven by onAnimationComplete, not setTimeout)
  useEffect(() => {
    if (animationsDone && shouldShowHint.current) {
      setShowMenuHint(true);
      shouldShowHint.current = false;
    }
  }, [animationsDone]);

  // Navigate on exit animation complete (Prompt 1)
  const handleExitComplete = () => {
    if (pendingPath.current) {
      navigate(pendingPath.current);
      pendingPath.current = null;
    }
  };

  const handleNavigate = (path: string) => {
    playClick();
    pendingPath.current = path;
    setIsExiting(true);
  };

  // ─── Mobile / landscape detection ───
  const isMobile = windowWidth < 768;
  const isLandscape = isMobile && windowWidth > windowHeight;

  const buttonStyle = isMobile
    ? "w-14 h-14 rounded-full bg-c-parchment-dark border-2 border-c-sepia shadow-[0_4px_10px_rgba(90,66,37,0.3)] cursor-pointer flex items-center justify-center transition-transform z-10 hover:bg-c-parchment-mid hover:scale-110 active:scale-95"
    : "w-20 h-20 md:w-24 md:h-24 rounded-full bg-c-parchment-dark border-2 border-c-sepia shadow-[0_4px_10px_rgba(90,66,37,0.3)] cursor-pointer flex items-center justify-center transition-transform z-10 hover:bg-c-parchment-mid hover:scale-110 active:scale-95";

  const centerX = 300;
  const centerY = 300;
  const radius = 180;

  const getCoordinates = (index: number, total: number) => {
    const angle = (index * (360 / total) - 90) * (Math.PI / 180);
    return { x: centerX + radius * Math.cos(angle), y: centerY + radius * Math.sin(angle) };
  };

  const menuItems = [
    { id: "music", path: "/exploresound", icon: <MusicIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Musical Kin" },
    { id: "food", path: "/explorefood", icon: <FoodIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Culinary Kin" },
    { id: "fusion", path: "/fusion", icon: <FusionIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Fusion Lab" },
    { id: "gallery", path: "/gallery", icon: <GalleryIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Gallery" },
    { id: "atlas", path: "/atlas", icon: <AtlasIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Cultural Atlas" },
    { id: "deck", path: "/explorers-deck", icon: <DeckIcon className={`${isMobile ? "w-7 h-7" : "w-10 h-10 md:w-12 md:h-12"} text-c-warm`} />, label: "Explorer's Deck" },
  ];

  const isPaused = !!hoveredButton || isExiting;

  // ─── Responsive pentagon scale ───
  // Desktop: only cap at 1 by width. Mobile: factor in height too.
  // Landscape mobile: reserve less vertical space (title is compact, footer hidden).
  const widthScale = (windowWidth - 40) / 600;
  const heightReserved = isMobile ? (isLandscape ? 80 : 160) : 0;
  const heightScale = isMobile ? (windowHeight - heightReserved) / 600 : 1;
  const pentagonScale = Math.min(1, widthScale, heightScale);

  // The visual size after scale — use this for the wrapper so layout flow matches the visual
  const visualSize = isMobile ? Math.round(600 * pentagonScale) : 600;

  return (
    <div
      className="min-h-screen h-screen w-full flex flex-col items-center justify-center relative overflow-hidden cursor-default"
      style={{ background: ambientEnabled ? "rgba(207,194,168,0.85)" : "transparent", transition: "background-color 4s ease-in-out" }}
    >
      <style>{`
        @keyframes orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes counter-orbit { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
      `}</style>

      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        onAnimationComplete={handleExitComplete}
        className="fixed inset-0 pointer-events-none"
        style={{ background: "var(--culturae-cover)", zIndex: 200 }}
      />

      <motion.div
        initial={{ filter: "blur(60px)", opacity: 0 }}
        animate={{ filter: isExiting ? "blur(60px)" : "blur(3px)", opacity: isExiting ? 0.4 : 0.85 }}
        transition={{ duration: 2.0, ease: "easeInOut" }}
        className="absolute inset-0"
        style={{ backgroundImage: `url(${mapBg})`, backgroundSize: "100% auto", backgroundPosition: "top center", backgroundRepeat: "no-repeat", backgroundColor: "var(--culturae-cover)" }}
      />

      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(235, 225, 205, 0.4) 0%, rgba(215, 200, 175, 0.5) 50%, rgba(180, 165, 140, 0.75) 100%)" }} />

      <div className="absolute inset-4 md:inset-8 pointer-events-none" style={{ border: "1.5px solid rgba(75, 58, 35, 0.25)", borderRadius: 4 }} />

      <div className="relative z-10 flex flex-col items-center px-6 h-full justify-center">
        {/* Title — compact in landscape, normal in portrait, full size on desktop */}
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: isExiting ? -150 : 0, opacity: isExiting ? 0 : 1 }}
          transition={{ duration: 1.0, delay: isExiting ? 0 : 0.5 }}
          className={`text-center absolute ${isLandscape ? "top-1" : "top-[5%] md:top-[8%]"}`}
        >
          <h1
            className={`${isLandscape ? "text-xl" : "text-4xl md:text-6xl"} mb-1 md:mb-2`}
            style={{
              fontFamily: "'Cinzel', serif",
              color: "var(--culturae-ink)",
              letterSpacing: "0.12em",
              fontWeight: 700,
            }}
          >
            Culturae
          </h1>
          {/* Hide subtitle in landscape to save vertical space */}
          {!isLandscape && (
            <p className="italic text-base md:text-xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-ink)" }}>
              &ldquo;Musica et cibus mentem et animam nutriunt&rdquo;
            </p>
          )}
        </motion.div>

        {/* Pentagonal Menu — responsive scaling
             Desktop: fixed 600×600 container, scale always 1, mt-24
             Mobile portrait: collapsed wrapper matching visual size, scale < 1
             Mobile landscape: same, with tighter spacing */}
        {isMobile ? (
          <div
            className="relative flex items-center justify-center"
            style={{
              width: visualSize,
              height: visualSize,
              marginTop: isLandscape ? 28 : 48,
            }}
          >
            <div
              className="absolute"
              style={{
                width: 600,
                height: 600,
                left: "50%",
                top: "50%",
                marginLeft: -300,
                marginTop: -300,
                transform: `scale(${pentagonScale})`,
                transformOrigin: "center center",
              }}
            >
              <div className="absolute inset-0" style={{ animation: "orbit 60s linear infinite", animationPlayState: isPaused ? "paused" : "running" }}>
                <motion.svg
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isExiting ? 0 : 0.4 }}
                  transition={{ delay: 2.0, duration: 1 }}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 600 600"
                  style={{ overflow: "visible" }}
                >
                  <motion.path
                    d={menuItems.map((_, i) => { const c = getCoordinates(i, menuItems.length); return `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`; }).join(" ") + " Z"}
                    fill="none" stroke="var(--culturae-sepia)" strokeWidth="2" strokeDasharray="5,5"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.5, duration: 2, ease: "easeInOut" }}
                  />
                  <motion.path
                    d={menuItems.map((_, i) => { const c = getCoordinates(i, menuItems.length); const n = getCoordinates((i + 2) % menuItems.length, menuItems.length); return `M ${c.x} ${c.y} L ${n.x} ${n.y}`; }).join(" ")}
                    fill="none" stroke="var(--culturae-gold)" strokeWidth="1" opacity="0.3"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 2.0, duration: 2, ease: "easeInOut" }}
                  />
                </motion.svg>

                {menuItems.map((item, index) => {
                  const coords = getCoordinates(index, menuItems.length);
                  const isLast = index === menuItems.length - 1;
                  return (
                    <div
                      key={item.id}
                      style={{
                        position: "absolute", left: coords.x, top: coords.y, width: 0, height: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        animation: "counter-orbit 60s linear infinite", animationPlayState: isPaused ? "paused" : "running",
                      }}
                    >
                      <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: isExiting ? 0.8 : 1, opacity: isExiting ? 0 : 1 }}
                        transition={{ delay: 1.0 + index * 0.1, duration: 0.8, ease: bouncyEasing }}
                        onAnimationComplete={isLast && !animationsDone ? () => setAnimationsDone(true) : undefined}
                        whileHover={{ scale: 1.15, boxShadow: "0 0 30px rgba(75, 55, 30, 0.5)", zIndex: 100 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleNavigate(item.path)}
                        onMouseEnter={() => setHoveredButton(item.id)}
                        onMouseLeave={() => setHoveredButton(null)}
                        className={buttonStyle}
                      >
                        {item.icon}
                      </motion.button>
                    </div>
                  );
                })}
              </div>

              <AnimatePresence>
                {hoveredButton && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-6 py-3 bg-c-parchment/90 border-2 border-c-sepia rounded-lg whitespace-nowrap z-50 shadow-2xl backdrop-blur-sm pointer-events-none"
                  >
                    <span className="font-serif text-lg text-c-warm tracking-widest font-bold uppercase">
                      {menuItems.find((i) => i.id === hoveredButton)?.label}
                    </span>
                    <div className="w-full h-[1px] bg-c-sepia mt-1 opacity-50" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          /* Desktop: original fixed 600×600 container, no scale collapse needed */
          <div
            className="relative w-[600px] h-[600px] flex items-center justify-center mt-24"
            style={{ transform: `scale(${pentagonScale})`, transformOrigin: "center center" }}
          >
            <div className="absolute inset-0" style={{ animation: "orbit 60s linear infinite", animationPlayState: isPaused ? "paused" : "running" }}>
              <motion.svg
                initial={{ opacity: 0 }}
                animate={{ opacity: isExiting ? 0 : 0.4 }}
                transition={{ delay: 2.0, duration: 1 }}
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 600 600"
                style={{ overflow: "visible" }}
              >
                <motion.path
                  d={menuItems.map((_, i) => { const c = getCoordinates(i, menuItems.length); return `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`; }).join(" ") + " Z"}
                  fill="none" stroke="var(--culturae-sepia)" strokeWidth="2" strokeDasharray="5,5"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.5, duration: 2, ease: "easeInOut" }}
                />
                <motion.path
                  d={menuItems.map((_, i) => { const c = getCoordinates(i, menuItems.length); const n = getCoordinates((i + 2) % menuItems.length, menuItems.length); return `M ${c.x} ${c.y} L ${n.x} ${n.y}`; }).join(" ")}
                  fill="none" stroke="var(--culturae-gold)" strokeWidth="1" opacity="0.3"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 2.0, duration: 2, ease: "easeInOut" }}
                />
              </motion.svg>

              {menuItems.map((item, index) => {
                const coords = getCoordinates(index, menuItems.length);
                const isLast = index === menuItems.length - 1;
                return (
                  <div
                    key={item.id}
                    style={{
                      position: "absolute", left: coords.x, top: coords.y, width: 0, height: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      animation: "counter-orbit 60s linear infinite", animationPlayState: isPaused ? "paused" : "running",
                    }}
                  >
                    <motion.button
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: isExiting ? 0.8 : 1, opacity: isExiting ? 0 : 1 }}
                      transition={{ delay: 1.0 + index * 0.1, duration: 0.8, ease: bouncyEasing }}
                      onAnimationComplete={isLast && !animationsDone ? () => setAnimationsDone(true) : undefined}
                      whileHover={{ scale: 1.15, boxShadow: "0 0 30px rgba(75, 55, 30, 0.5)", zIndex: 100 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleNavigate(item.path)}
                      onMouseEnter={() => setHoveredButton(item.id)}
                      onMouseLeave={() => setHoveredButton(null)}
                      className={buttonStyle}
                    >
                      {item.icon}
                    </motion.button>
                  </div>
                );
              })}
            </div>

            <AnimatePresence>
              {hoveredButton && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-6 py-3 bg-c-parchment/90 border-2 border-c-sepia rounded-lg whitespace-nowrap z-50 shadow-2xl backdrop-blur-sm pointer-events-none"
                >
                  <span className="font-serif text-lg text-c-warm tracking-widest font-bold uppercase">
                    {menuItems.find((i) => i.id === hoveredButton)?.label}
                  </span>
                  <div className="w-full h-[1px] bg-c-sepia mt-1 opacity-50" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* First-visit hint (Prompt 4) — auto-dismisses via onAnimationComplete */}
        <AnimatePresence>
          {showMenuHint && animationsDone && !hoveredButton && !isExiting && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -10] }}
              transition={{ duration: 5, times: [0, 0.1, 0.85, 1], ease: "easeInOut" }}
              onAnimationComplete={() => {
                setShowMenuHint(false);
                setStorageItem("culturae_menu_hinted", true);
              }}
              className="absolute bottom-24 flex flex-col items-center gap-1 pointer-events-none z-20"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" opacity="0.6">
                <path d="M8 12V4M4 8l4-4 4 4" stroke="var(--culturae-gold-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p
                className="italic text-center"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "12px", color: "var(--culturae-gold-light)", opacity: 0.8 }}
              >
                Hover upon a sphere to begin your expedition
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer — hidden in landscape to save space */}
        {!isLandscape && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ opacity: isExiting ? 0 : 1, y: isExiting ? 50 : 0 }}
            transition={{ duration: 1, delay: 2.5 }}
            className="flex flex-col items-center justify-center gap-2 text-c-sepia opacity-50 absolute bottom-3 w-full"
          >
            <div className="flex items-center gap-4">
              <svg width="60" height="1"><line x1="0" y1="0" x2="60" y2="0" stroke="var(--culturae-sepia)" strokeWidth="0.5" strokeDasharray="2,3" /></svg>
              <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 14, letterSpacing: "0.2em" }}>MMXXVI</span>
              <svg width="60" height="1"><line x1="0" y1="0" x2="60" y2="0" stroke="var(--culturae-sepia)" strokeWidth="0.5" strokeDasharray="2,3" /></svg>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {!animationsDone && !isExiting && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute bottom-20">
              <LoadingSpinner />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}