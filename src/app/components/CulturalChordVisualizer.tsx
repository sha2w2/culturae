import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "motion/react";
import {
  generateCulturalChord,
  regionToChordLayer,
  type CulturalChordResult,
  type ChordLayer,
} from "../utils/culturalChord";

interface CulturalChordVisualizerProps {
  fusionName: string;
  regionIds: string[];
  onComplete?: () => void;
}

export function CulturalChordVisualizer({
  fusionName,
  regionIds,
  onComplete,
}: CulturalChordVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chordRef = useRef<CulturalChordResult | null>(null);
  const rafRef = useRef<number>(0);
  const [layers, setLayers] = useState<ChordLayer[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const chord = chordRef.current;
    if (!canvas || !chord) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const analyser = chord.analyser;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      // Dark parchment background
      ctx.fillStyle = "#1a1005";
      ctx.fillRect(0, 0, width, height);

      // Subtle grid lines
      ctx.strokeStyle = "rgba(196, 149, 42, 0.08)";
      ctx.lineWidth = 0.5;
      for (let y = 0; y < height; y += height / 8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center line
      ctx.strokeStyle = "rgba(196, 149, 42, 0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Waveform — amber #c4952a with glow
      ctx.shadowColor = "rgba(196, 165, 42, 0.6)";
      ctx.shadowBlur = 8;
      ctx.strokeStyle = "#c4a52a";
      ctx.lineWidth = 2;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Reset shadow for next frame
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
    };

    draw();
  }, []);

  useEffect(() => {
    if (!regionIds.length) return;

    // Always compute layers for Acoustic DNA display, even if muted
    const computedLayers = regionIds.map((id) => regionToChordLayer(id));
    setLayers(computedLayers);

    // Small delay for the UI to render before audio starts
    const timer = setTimeout(() => {
      const chord = generateCulturalChord(regionIds);

      if (!chord) {
        // Muted or no audio — still show the visual progression silently
        setIsPlaying(true);
        const startTime = Date.now();
        const SILENT_DURATION = 4;
        const progressInterval = setInterval(() => {
          const elapsed = (Date.now() - startTime) / 1000;
          const pct = Math.min(elapsed / SILENT_DURATION, 1);
          setProgress(pct);
          if (pct >= 1) {
            clearInterval(progressInterval);
            setIsPlaying(false);
            setTimeout(() => { onComplete?.(); }, 800);
          }
        }, 50);
        return () => clearInterval(progressInterval);
      }

      chordRef.current = chord;
      setIsPlaying(true);
      drawWaveform();

      // Progress tracker
      const startTime = Date.now();
      const progressInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const pct = Math.min(elapsed / chord.duration, 1);
        setProgress(pct);
        if (pct >= 1) {
          clearInterval(progressInterval);
          setIsPlaying(false);
          // Give a brief moment to see the completed state, then fire onComplete
          setTimeout(() => {
            onComplete?.();
          }, 800);
        }
      }, 50);

      return () => clearInterval(progressInterval);
    }, 300);

    return () => {
      clearTimeout(timer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      chordRef.current?.stop();
    };
  }, [regionIds, drawWaveform, onComplete]);

  // Adjust canvas resolution on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(dpr, dpr);
  }, []);

  const acousticDNA = layers.map((l) => l.label).join(" + ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-2xl mx-auto mt-6"
    >
      {/* Title */}
      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-center text-lg mb-3"
        style={{
          fontFamily: "'Cinzel', serif",
          color: "var(--culturae-gold-light)",
          letterSpacing: "0.08em",
          textShadow: "0 0 12px rgba(196,165,42,0.4)",
        }}
      >
        Your Synthesized Chord &mdash; {fusionName}
      </motion.h3>

      {/* Canvas Visualizer */}
      <div
        className="relative rounded-lg overflow-hidden border-2 border-c-gold-light/30 shadow-xl"
        style={{
          background: "var(--culturae-ink)",
          boxShadow: "0 0 24px rgba(196,149,42,0.15), inset 0 0 30px rgba(0,0,0,0.4)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-full"
          style={{ height: "140px", display: "block" }}
        />

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#c4952a]/10">
          <motion.div
            className="h-full"
            style={{
              width: `${progress * 100}%`,
              background: "linear-gradient(90deg, #c4952a, #e8c84a)",
              boxShadow: "0 0 8px rgba(196,165,42,0.5)",
            }}
          />
        </div>

        {/* Playing indicator */}
        {isPlaying && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-[#c4952a]"
            />
            <span
              className="text-[10px] uppercase tracking-widest"
              style={{ fontFamily: "'Cinzel', serif", color: "#c4952a" }}
            >
              Generating
            </span>
          </div>
        )}

        {!isPlaying && progress >= 1 && (
          <div className="absolute top-3 right-3">
            <span
              className="text-[10px] uppercase tracking-widest"
              style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold-light)", opacity: 0.7 }}
            >
              Sealed
            </span>
          </div>
        )}
      </div>

      {/* Acoustic DNA Label */}
      {layers.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-3 text-center"
        >
          <p
            className="text-[10px] uppercase tracking-widest mb-1"
            style={{ fontFamily: "'Cinzel', serif", color: "var(--culturae-gold)", opacity: 0.6 }}
          >
            Acoustic DNA
          </p>
          <p
            className="text-xs leading-relaxed"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: "italic",
              color: "var(--culturae-gold-light)",
              textShadow: "0 0 6px rgba(196,165,42,0.2)",
            }}
          >
            {acousticDNA}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}