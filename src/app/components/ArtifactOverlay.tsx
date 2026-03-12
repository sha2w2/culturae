import { motion } from "motion/react";
import { useLivingEcosystem } from "./LivingEcosystemProvider";

export function ArtifactOverlay() {
  const { southPulse } = useLivingEcosystem();
  // Generate random dust motes
  const motes = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    size: Math.random() * 3 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
      {/* Flickering Candlelight effect */}
      <motion.div
        animate={{
          opacity: southPulse ? [0.4, 0.6, 0.4] : [0.15, 0.25, 0.2, 0.28, 0.18],
          scale: southPulse ? 1.05 : 1,
        }}
        transition={{
          duration: southPulse ? 0.1 : 4,
          repeat: southPulse ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-[#ffd280] mix-blend-overlay"
      />

      {/* Floating Dust Motes (Wisdom Particles) */}
      {motes.map((mote) => (
        <motion.div
          key={mote.id}
          initial={{ opacity: 0, y: "100%" }}
          animate={{
            opacity: [0, 0.4, 0],
            y: ["100%", "0%"],
            x: [`${mote.x}%`, `${mote.x + (Math.random() * 10 - 5)}%`],
          }}
          transition={{
            duration: mote.duration,
            repeat: Infinity,
            delay: mote.delay,
            ease: "linear",
          }}
          className="absolute rounded-full bg-white/30"
          style={{
            width: mote.size,
            height: mote.size,
            left: `${mote.x}%`,
            filter: "blur(1px)",
          }}
        />
      ))}

      {/* Subtle Grain/Texture Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("https://www.transparenttextures.com/patterns/stardust.png")`,
        }}
      />
    </div>
  );
}

export function OrnateCorners() {
  return (
    <>
      {/* Top Left Corner */}
      <div className="absolute top-4 left-4 w-16 h-16 pointer-events-none z-20 opacity-40">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-c-sepia">
          <path d="M10 90 V10 H90" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="4" fill="var(--culturae-sepia)" />
          <path d="M20 10 Q20 20 10 20" strokeWidth="1" />
          <path d="M10 30 Q15 30 15 10" strokeWidth="0.5" strokeDasharray="2 2" />
        </svg>
      </div>
      {/* Top Right Corner */}
      <div className="absolute top-4 right-4 w-16 h-16 pointer-events-none z-20 opacity-40 rotate-90">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-c-sepia">
          <path d="M10 90 V10 H90" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="4" fill="var(--culturae-sepia)" />
          <path d="M20 10 Q20 20 10 20" strokeWidth="1" />
        </svg>
      </div>
      {/* Bottom Left Corner */}
      <div className="absolute bottom-4 left-4 w-16 h-16 pointer-events-none z-20 opacity-40 -rotate-90">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-c-sepia">
          <path d="M10 90 V10 H90" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="4" fill="var(--culturae-sepia)" />
          <path d="M20 10 Q20 20 10 20" strokeWidth="1" />
        </svg>
      </div>
      {/* Bottom Right Corner */}
      <div className="absolute bottom-4 right-4 w-16 h-16 pointer-events-none z-20 opacity-40 rotate-180">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-c-sepia">
          <path d="M10 90 V10 H90" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="4" fill="var(--culturae-sepia)" />
          <path d="M20 10 Q20 20 10 20" strokeWidth="1" />
        </svg>
      </div>
    </>
  );
}