import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, Volume1, VolumeX } from "lucide-react";
import { getVolume, setVolume, startBgMusic } from "../utils/sounds";

export function SoundToggle() {
  const [vol, setVol] = useState(() => getVolume());
  const [showSlider, setShowSlider] = useState(false);
  const [started, setStarted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevVolumeRef = useRef(vol > 0 ? vol : 0.5);

  // Keep sounds.ts in sync whenever local vol changes
  useEffect(() => {
    setVolume(vol);
    if (vol > 0) prevVolumeRef.current = vol;
  }, [vol]);

  // Start background music on first user interaction
  useEffect(() => {
    const handleInteraction = () => {
      if (!started) {
        startBgMusic();
        setStarted(true);
      }
    };
    document.addEventListener("click", handleInteraction, { once: true });
    return () => document.removeEventListener("click", handleInteraction);
  }, [started]);

  // Close slider when clicking outside
  useEffect(() => {
    if (!showSlider) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSlider(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showSlider]);

  const toggleMute = () => {
    if (vol > 0) {
      setVol(0);
    } else {
      setVol(prevVolumeRef.current || 0.5);
    }
  };

  const VolumeIcon = vol === 0 ? VolumeX : vol < 0.5 ? Volume1 : Volume2;

  return (
    <div ref={containerRef} className="fixed bottom-6 left-6 z-50 flex flex-col-reverse items-center gap-2">
      {/* Main button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: "spring" }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          if (showSlider) {
            toggleMute();
          } else {
            setShowSlider(true);
          }
        }}
        className="w-10 h-10 rounded-full bg-c-parchment-dark border-2 border-c-sepia/30 flex items-center justify-center shadow-lg hover:bg-c-parchment-mid transition-colors"
        title={vol === 0 ? "Unmute" : showSlider ? "Mute" : "Volume"}
      >
        <VolumeIcon size={16} className={vol === 0 ? "text-c-sepia/50" : "text-c-sepia"} />
      </motion.button>

      {/* Volume slider popup */}
      <AnimatePresence>
        {showSlider && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="flex flex-col items-center gap-1.5 px-3 py-4 bg-c-parchment border-2 border-c-sepia/25 rounded-xl shadow-xl"
            style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}
          >
            {/* Volume percentage */}
            <span
              className="text-[10px] font-bold tabular-nums select-none"
              style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold)", letterSpacing: "0.04em" }}
            >
              {Math.round(vol * 100)}%
            </span>

            {/* Vertical slider track */}
            <div className="relative w-6 h-28 flex items-center justify-center">
              <div
                className="absolute w-1.5 rounded-full bg-c-sepia/15"
                style={{ height: "100%" }}
              />
              {/* Filled portion */}
              <div
                className="absolute bottom-0 w-1.5 rounded-full"
                style={{
                  height: `${vol * 100}%`,
                  background: "linear-gradient(to top, var(--culturae-gold), var(--culturae-gold-light))",
                }}
              />
              {/* Invisible range input overlaying the track */}
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(vol * 100)}
                onChange={(e) => setVol(parseInt(e.target.value) / 100)}
                className="absolute w-28 h-6 opacity-0 cursor-pointer"
                style={{
                  // Rotate to make it vertical
                  transform: "rotate(-90deg)",
                  transformOrigin: "center center",
                }}
              />
              {/* Thumb indicator */}
              <div
                className="absolute w-4 h-4 rounded-full bg-c-gold border-2 border-c-parchment shadow-md pointer-events-none"
                style={{
                  bottom: `calc(${vol * 100}% - 8px)`,
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              />
            </div>

            {/* Min label */}
            <VolumeX size={10} className="text-c-sepia/40" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}