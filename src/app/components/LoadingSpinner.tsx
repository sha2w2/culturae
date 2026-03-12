import { motion } from "motion/react";

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="relative w-10 h-10 flex items-center justify-center"
      >
        {/* Outer Ring */}
        <div className="absolute inset-0 border-2 border-c-sepia/20 rounded-full" />
        {/* Spinning Segment */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="20"
            cy="20"
            r="18"
            fill="none"
            stroke="var(--culturae-sepia)"
            strokeWidth="2"
            strokeDasharray="30 100"
            strokeLinecap="round"
            className="opacity-60"
          />
        </svg>
        {/* Center dot */}
        <div className="w-1.5 h-1.5 bg-c-sepia rounded-full opacity-40" />
      </motion.div>
      <span 
        className="italic text-[10px] tracking-widest text-c-sepia/60"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        ILLUMINATING...
      </span>
    </div>
  );
}