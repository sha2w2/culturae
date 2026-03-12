import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { setStorageItem, STORAGE_KEYS } from "../utils/localStorage";
import { CulinaryIcon, MusicIcon } from "./ThemeIcons";

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [scholarName, setScholarName] = useState("");
  const [primaryPath, setPrimaryPath] = useState<'culinary' | 'music' | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  // Track when path card flip animation is pending
  const [pendingStep3, setPendingStep3] = useState(false);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (scholarName.trim()) {
      setStorageItem(STORAGE_KEYS.SCHOLAR_NAME, scholarName.trim());
      setStep(2);
    }
  };

  const handlePathSelect = (path: 'culinary' | 'music') => {
    setPrimaryPath(path);
    setStorageItem(STORAGE_KEYS.PRIMARY_PATH, path);
    setPendingStep3(true);
  };

  // Called when the wax-seal card-flip animation completes
  const handleFlipComplete = () => {
    if (pendingStep3) {
      setPendingStep3(false);
      setStep(3);
    }
  };

  const handleComplete = () => {
    setStorageItem(STORAGE_KEYS.INITIATED, true);
    setIsExiting(true);
  };

  // Called when the exit crossfade animation completes
  const handleExitAnimationComplete = () => {
    if (isExiting) {
      onComplete();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[300] flex items-center justify-center"
      style={{ background: "rgba(26, 16, 5, 0.9)", backdropFilter: 'blur(10px)' }}
    >
      <AnimatePresence mode="wait">
        {/* Step 1: Name Input */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="max-w-lg w-full mx-6 p-8 rounded-lg shadow-2xl"
            style={{
              background: "var(--culturae-parchment)",
              border: "4px solid var(--culturae-gold)",
            }}
          >
            <h2
              className="text-3xl text-center mb-6"
              style={{
                fontFamily: "'Cinzel', serif",
                color: "var(--culturae-ink)",
                letterSpacing: "0.08em"
              }}
            >
              Who Seeks Knowledge?
            </h2>
            
            <form onSubmit={handleNameSubmit}>
              <div className="mb-6">
                <label
                  className="block mb-2 text-sm"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: "var(--culturae-sepia)"
                  }}
                >
                  Enter your name, scholar:
                </label>
                <input
                  type="text"
                  value={scholarName}
                  onChange={(e) => setScholarName(e.target.value)}
                  placeholder="Your name..."
                  autoFocus
                  className="w-full px-0 py-3 bg-transparent border-0 border-b-2 focus:outline-none transition-colors"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '1.4rem',
                    fontStyle: 'italic',
                    color: 'var(--culturae-ink)',
                    borderColor: scholarName.trim() ? 'var(--culturae-gold)' : 'rgba(90,66,37,0.3)',
                  }}
                />
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={!scholarName.trim()}
                className="w-full px-6 py-3 rounded-lg font-serif shadow-lg transition-all"
                style={{
                  background: scholarName.trim() ? 'var(--culturae-gold)' : 'var(--culturae-cover)',
                  color: scholarName.trim() ? 'var(--culturae-parchment)' : 'rgba(90,66,37,0.4)',
                  border: `2px solid ${scholarName.trim() ? 'var(--culturae-gold-dark)' : 'rgba(90,66,37,0.2)'}`,
                  cursor: scholarName.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                Continue
              </motion.button>
            </form>

            <p
              className="text-center text-xs mt-4 italic"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--culturae-sepia)",
                opacity: 0.7
              }}
            >
              Press Enter to proceed
            </p>
          </motion.div>
        )}

        {/* Step 2: Path Selection */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="max-w-4xl w-full mx-6 p-8 rounded-lg shadow-2xl"
            style={{
              background: "var(--culturae-parchment)",
              border: "4px solid var(--culturae-gold)",
            }}
          >
            <h2
              className="text-3xl text-center mb-2"
              style={{
                fontFamily: "'Cinzel', serif",
                color: "var(--culturae-ink)",
                letterSpacing: "0.08em"
              }}
            >
              Choose Your Realm
            </h2>
            <p
              className="text-center mb-8 italic"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--culturae-sepia)"
              }}
            >
              Where shall your journey begin, {scholarName}?
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Culinary Arts Card */}
              <motion.button
                onClick={() => handlePathSelect('culinary')}
                whileHover={{ scale: 1.03, rotateY: 5 }}
                whileTap={{ scale: 0.97 }}
                className="relative p-8 rounded-lg shadow-lg hover:shadow-xl transition-all text-left overflow-hidden"
                style={{
                  background: "var(--culturae-parchment-dark)",
                  border: "2px solid rgba(90,66,37,0.3)",
                  perspective: '1000px',
                  transformStyle: 'preserve-3d',
                }}
              >
                <AnimatePresence>
                  {primaryPath === 'culinary' && (
                    <motion.div
                      initial={{ rotateY: 0 }}
                      animate={{ rotateY: 180 }}
                      transition={{ duration: 0.6 }}
                      onAnimationComplete={handleFlipComplete}
                      className="absolute inset-0 flex items-center justify-center rounded-lg"
                      style={{ background: "var(--culturae-gold)", backfaceVisibility: 'hidden' }}
                    >
                      <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
                        style={{ background: "var(--culturae-gold)", border: "4px solid var(--culturae-gold-light)" }}>
                        <CulinaryIcon className="w-10 h-10" style={{ color: "var(--culturae-parchment)" }} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center">
                  <div className="flex justify-center mb-4" style={{ color: "var(--culturae-gold)" }}>
                    <CulinaryIcon className="w-16 h-16" />
                  </div>
                  <h3
                    className="text-2xl mb-3"
                    style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)" }}
                  >
                    Culinary Arts
                  </h3>
                  <p
                    className="text-sm italic"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}
                  >
                    Explore the world through taste, spice, and tradition. Discover how cultures express themselves through food.
                  </p>
                </div>
              </motion.button>

              {/* Musical Arts Card */}
              <motion.button
                onClick={() => handlePathSelect('music')}
                whileHover={{ scale: 1.03, rotateY: -5 }}
                whileTap={{ scale: 0.97 }}
                className="relative p-8 rounded-lg shadow-lg hover:shadow-xl transition-all text-left overflow-hidden"
                style={{
                  background: "var(--culturae-parchment-dark)",
                  border: "2px solid rgba(90,66,37,0.3)",
                  perspective: '1000px',
                  transformStyle: 'preserve-3d',
                }}
              >
                <AnimatePresence>
                  {primaryPath === 'music' && (
                    <motion.div
                      initial={{ rotateY: 0 }}
                      animate={{ rotateY: 180 }}
                      transition={{ duration: 0.6 }}
                      onAnimationComplete={handleFlipComplete}
                      className="absolute inset-0 flex items-center justify-center rounded-lg"
                      style={{ background: "var(--culturae-gold)", backfaceVisibility: 'hidden' }}
                    >
                      <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
                        style={{ background: "var(--culturae-gold)", border: "4px solid var(--culturae-gold-light)" }}>
                        <MusicIcon className="w-10 h-10" style={{ color: "var(--culturae-parchment)" }} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center">
                  <div className="flex justify-center mb-4" style={{ color: "var(--culturae-gold)" }}>
                    <MusicIcon className="w-16 h-16" />
                  </div>
                  <h3
                    className="text-2xl mb-3"
                    style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-ink)" }}
                  >
                    Musical Arts
                  </h3>
                  <p
                    className="text-sm italic"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--culturae-sepia)", lineHeight: 1.6 }}
                  >
                    Journey through rhythm, melody, and harmony. Discover how cultures tell their stories through sound.
                  </p>
                </div>
              </motion.button>
            </div>

            <p
              className="text-center text-xs mt-6 italic"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--culturae-sepia)",
                opacity: 0.7
              }}
            >
              Choose your starting path — you may explore both realms later
            </p>
          </motion.div>
        )}

        {/* Step 3: Journey Begins */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center max-w-2xl mx-6"
          >
            {/* Logo Burn-In Effect */}
            <motion.div
              initial={{ clipPath: 'circle(0% at 50% 50%)' }}
              animate={{ clipPath: 'circle(100% at 50% 50%)' }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="mb-8"
            >
              <h1
                className="text-7xl"
                style={{
                  fontFamily: "'Cinzel', serif",
                  color: "var(--culturae-parchment)",
                  letterSpacing: "0.12em",
                  fontWeight: 700,
                  textShadow: '0 0 20px rgba(196, 149, 42, 0.5)'
                }}
              >
                Culturae
              </h1>
            </motion.div>

            {/* Typing Tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              className="text-2xl italic mb-8"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--culturae-gold-light)",
                letterSpacing: '0.05em'
              }}
            >
              &ldquo;Cibus et cantus mentem et animam nutriunt&rdquo;
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.5 }}
            >
              <motion.button
                onClick={handleComplete}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-12 py-4 rounded-lg font-serif text-lg shadow-2xl transition-colors"
                style={{
                  background: "var(--culturae-gold)",
                  color: "var(--culturae-parchment)",
                  border: "2px solid var(--culturae-gold-light)",
                }}
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(196, 149, 42, 0.3)',
                    '0 0 30px rgba(196, 149, 42, 0.6)',
                    '0 0 20px rgba(196, 149, 42, 0.3)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Begin Journey
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crossfade to home — uses onAnimationComplete instead of setTimeout */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 1.5 }}
        onAnimationComplete={handleExitAnimationComplete}
        className="fixed inset-0 pointer-events-none"
        style={{ background: "var(--culturae-cover)", zIndex: 400 }}
      />
    </motion.div>
  );
}
