import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ScaleIllustration } from "../components/ScaleIllustration";
import { DiscoveryQuiz } from "../components/DiscoveryQuiz";
import { ArrowLeft } from "lucide-react";
import { playClick } from "../utils/sounds";
import foodBg from "figma:asset/a7ea5739c00d1bded025c1f28d5b2dee8ead8b9a.png";

const bouncyEasing = [0.68, -0.55, 0.265, 1.55] as const;

export function ExploreFood() {
  const navigate = useNavigate();
  const [tilt, setTilt] = useState<"left" | "right" | "balanced">("balanced");
  const [leftHovered, setLeftHovered] = useState(false);
  const [rightHovered, setRightHovered] = useState(false);
  const [chosen, setChosen] = useState<"personality" | "taste" | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const pendingAction = useRef<"home" | "quiz" | null>(null);

  const handleExitComplete = () => {
    if (pendingAction.current === "home") {
      navigate("/");
      pendingAction.current = null;
    } else if (pendingAction.current === "quiz") {
      setShowQuiz(true);
      setIsExiting(false);
      pendingAction.current = null;
    }
  };

  const handleBeginDiscovery = () => {
    pendingAction.current = "quiz";
    setIsExiting(true);
  };

  const handleBack = () => {
    pendingAction.current = "home";
    setIsExiting(true);
  };

  const handleCloseQuiz = () => {
    setShowQuiz(false);
    pendingAction.current = "home";
    setIsExiting(true);
  };

  const handleLeftClick = () => {
    setTilt("left");
    setChosen("personality");
  };

  const handleRightClick = () => {
    setTilt("right");
    setChosen("taste");
  };

  return (
    <div
      className="min-h-screen h-screen w-full flex flex-col items-center relative overflow-hidden cursor-default"
      style={{ background: "transparent" }}
    >
      {/* Crossfade overlay for smooth page transitions */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        onAnimationComplete={handleExitComplete}
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "var(--culturae-cover)",
          zIndex: 200,
        }}
      />

      {/* Full-screen vintage background */}
      <motion.div
        initial={{ filter: "blur(60px)", opacity: 0 }}
        animate={{ 
          filter: isExiting ? "blur(60px)" : "blur(2.5px)", 
          opacity: isExiting ? 0 : 0.85 
        }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${foodBg})`,
          backgroundSize: "100% auto",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
          backgroundColor: "var(--culturae-cover)",
        }}
      />

      {/* Warm vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(235, 225, 205, 0.4) 0%, rgba(215, 200, 175, 0.5) 50%, rgba(180, 165, 140, 0.75) 100%)",
        }}
      />

      {/* Back button */}
      <motion.button
        initial={{ x: -20, opacity: 0 }}
        animate={{ 
          x: isExiting ? -20 : 0, 
          opacity: isExiting ? 0 : 1 
        }}
        transition={{ duration: 0.6, ease: bouncyEasing }}
        onClick={handleBack}
        className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 cursor-pointer z-20"
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 13,
          color: "var(--culturae-warm)",
          background: "none",
          border: "none",
          letterSpacing: "0.1em",
          fontWeight: 600,
        }}
      >
        <ArrowLeft size={16} strokeWidth={2} />
        <span>Return</span>
      </motion.button>

      {/* Content Container - Compact Layout */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl h-full p-4">
        
        {/* Header - Top Text */}
        <div className="mb-2 mt-4 overflow-hidden w-full flex justify-center">
            <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ 
                y: isExiting ? -100 : 0, 
                opacity: isExiting ? 0 : 1 
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center px-4"
            >
            <p
                className="tracking-[0.3em] uppercase mb-1"
                style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 10,
                color: "var(--culturae-warm)",
                fontWeight: 600,
                }}
            >
                The path of the heart
            </p>
            <h1
                style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "clamp(11px, 1.8vw, 14px)",
                color: "var(--culturae-ink)",
                letterSpacing: "0.05em",
                fontWeight: 700,
                marginBottom: 4,
                lineHeight: 1.4,
                }}
            >
                &ldquo;The discovery of a new dish confers more happiness on humanity, than the discovery of a new star.&rdquo;
                <br />
                <span style={{ fontSize: "clamp(9px, 1.4vw, 11px)", fontWeight: 600, opacity: 0.8 }}>
                  — Jean Anthelme Brillat-Savarin, French lawyer and gastronome (1755–1826)
                </span>
            </h1>
            <p
                className="italic"
                style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(13px, 1.8vw, 15px)",
                color: "var(--culturae-warm)",
                fontWeight: 600,
                }}
            >
                Discover cultural cuisine through the desires of your heart
            </p>
            </motion.div>
        </div>

        {/* Scale Section - Reduced Gap and Size */}
        <div className="w-full flex flex-col items-center justify-center -my-2 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ 
              opacity: isExiting ? 0 : 1, 
              scale: isExiting ? 0.8 : 0.85 
            }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-[600px]"
          >
            {/* Instruction moved inside scale area to save space */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: isExiting ? 0 : 1 }}
                transition={{ delay: 0.4 }}
                className="text-center mb-2 italic absolute w-full -top-6 left-0"
                style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 14,
                color: "var(--culturae-ink)",
                fontWeight: 500,
                pointerEvents: "none"
                }}
            >
                {tilt === "balanced"
                ? "Hover to reveal, then choose your path."
                : chosen === "personality"
                ? "The path of Personality."
                : "Taste Palette."}
            </motion.p>

            <ScaleIllustration
              tilt={tilt}
              leftLabel="Personality"
              rightLabel="Taste Palette"
              leftHovered={leftHovered}
              rightHovered={rightHovered}
              leftTooltip="Personality test for cultural cuisine alignment."
              rightTooltip="Current palette guides to cultural dishes."
              onLeftClick={handleLeftClick}
              onRightClick={handleRightClick}
              onLeftHover={setLeftHovered}
              onRightHover={setRightHovered}
            />
          </motion.div>
        </div>

        {/* Action Button Section - Bottom Text/Button */}
        <div className="h-24 flex flex-col items-center justify-start mt-2 w-full">
          <AnimatePresence mode="wait">
            {chosen && (
              <motion.div
                key="action-container"
                initial={{ opacity: 0, y: 40 }}
                animate={{ 
                  opacity: isExiting ? 0 : 1, 
                  y: isExiting ? 60 : 0 
                }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ duration: 0.6 }}
                className="text-center flex flex-col items-center"
              >
                <p
                  className="italic mb-3"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 16,
                    color: "var(--culturae-ink)",
                    fontWeight: 600,
                  }}
                >
                  &ldquo;{chosen === "personality" ? "Nosce te ipsum" : "Sapor vitae"}&rdquo;
                </p>
                
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.6, ease: bouncyEasing }}
                  whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(212, 168, 48, 0.4)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleBeginDiscovery}
                  className="px-8 py-2.5 relative group overflow-hidden cursor-pointer"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: 13,
                    color: "var(--culturae-parchment)",
                    background: "var(--culturae-sepia)",
                    border: "2px solid var(--culturae-sepia-light)",
                    borderRadius: 4,
                    letterSpacing: "0.15em",
                    fontWeight: 700,
                  }}
                >
                  Begin Discovery
                </motion.button>

                <button
                  onClick={() => {
                    setTilt("balanced");
                    setChosen(null);
                  }}
                  className="mt-3 cursor-pointer underline underline-offset-4 opacity-60 hover:opacity-100 transition-opacity"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 12,
                    color: "var(--culturae-sepia)",
                    background: "none",
                    border: "none",
                    fontWeight: 600,
                  }}
                >
                  Reset the Scale
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Quiz Modal */}
      <AnimatePresence>
        {showQuiz && (
          <DiscoveryQuiz
            type="food"
            mode={chosen === "personality" ? "personality" : "taste"}
            onClose={handleCloseQuiz}
          />
        )}
      </AnimatePresence>
    </div>
  );
}