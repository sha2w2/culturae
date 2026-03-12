import { motion } from "motion/react";

interface ScaleIllustrationProps {
  tilt: "left" | "right" | "balanced";
  leftLabel: string;
  rightLabel: string;
  leftHovered: boolean;
  rightHovered: boolean;
  leftTooltip: string;
  rightTooltip: string;
  onLeftClick: () => void;
  onRightClick: () => void;
  onLeftHover: (hovered: boolean) => void;
  onRightHover: (hovered: boolean) => void;
}

// Bouncy cubic-bezier from the reference CSS
const bouncyEasing = [0.68, -0.55, 0.265, 1.55] as const;
const bouncyTransition = { duration: 0.8, ease: bouncyEasing };

export function ScaleIllustration({
  tilt,
  leftLabel,
  rightLabel,
  leftHovered,
  rightHovered,
  leftTooltip,
  rightTooltip,
  onLeftClick,
  onRightClick,
  onLeftHover,
  onRightHover,
}: ScaleIllustrationProps) {
  const beamRotation = tilt === "left" ? -12 : tilt === "right" ? 12 : 0;

  // Vertical displacement for each side (like CSS tilt-down / tilt-up)
  const leftY = tilt === "left" ? 70 : tilt === "right" ? -35 : 0;
  const rightY = tilt === "right" ? 70 : tilt === "left" ? -35 : 0;

  // Golden brass colors
  const gold = "#b8860b";
  const goldLight = "#d4a830";
  const goldDark = "#8b6914";
  const goldDeep = "#7a5c10";

  return (
    <div className="relative w-full max-w-[650px] mx-auto" style={{ height: 480 }}>
      {/* Tooltip - Left */}
      {leftHovered && tilt === "balanced" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-0 left-2 md:left-6 max-w-[220px] z-10"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#5a3a1a",
            background: "rgba(239, 224, 198, 0.95)",
            border: "1px solid rgba(107, 66, 38, 0.3)",
            borderRadius: 8,
            padding: "12px 16px",
            boxShadow: "0 4px 20px rgba(90, 58, 26, 0.15)",
          }}
        >
          <p className="italic" style={{ fontSize: 14, lineHeight: 1.5 }}>
            {leftTooltip}
          </p>
        </motion.div>
      )}

      {/* Tooltip - Right */}
      {rightHovered && tilt === "balanced" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-0 right-2 md:right-6 max-w-[220px] z-10"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#5a3a1a",
            background: "rgba(239, 224, 198, 0.95)",
            border: "1px solid rgba(107, 66, 38, 0.3)",
            borderRadius: 8,
            padding: "12px 16px",
            boxShadow: "0 4px 20px rgba(90, 58, 26, 0.15)",
          }}
        >
          <p className="italic" style={{ fontSize: 14, lineHeight: 1.5 }}>
            {rightTooltip}
          </p>
        </motion.div>
      )}

      {/* SVG Scale */}
      <svg
        viewBox="0 0 560 420"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="pillarGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={goldDark} />
            <stop offset="30%" stopColor={goldLight} />
            <stop offset="50%" stopColor="#e0c050" />
            <stop offset="70%" stopColor={goldLight} />
            <stop offset="100%" stopColor={goldDark} />
          </linearGradient>
          <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0c050" />
            <stop offset="40%" stopColor={goldLight} />
            <stop offset="100%" stopColor={goldDark} />
          </linearGradient>
          <linearGradient id="bowlGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={goldLight} />
            <stop offset="50%" stopColor={gold} />
            <stop offset="100%" stopColor={goldDeep} />
          </linearGradient>
          <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={goldLight} />
            <stop offset="100%" stopColor={goldDeep} />
          </linearGradient>
        </defs>

        {/* ===== BASE / PEDESTAL ===== */}
        <path
          d="M215 380 L345 380 L360 395 L200 395 Z"
          fill="url(#baseGrad)"
          stroke={goldDeep}
          strokeWidth="1"
        />
        <ellipse cx="280" cy="397" rx="85" ry="5" fill="rgba(90, 58, 26, 0.12)" />
        <path d="M225 380 L335 380" stroke="#e0c050" strokeWidth="0.8" opacity="0.5" />

        {/* ===== PILLAR ===== */}
        <path
          d="M265 380 L268 140 L292 140 L295 380 Z"
          fill="url(#pillarGrad)"
          stroke={goldDark}
          strokeWidth="0.8"
        />
        <path d="M275 380 L277 145 L283 145 L285 380" fill="rgba(255, 220, 100, 0.2)" />
        <path
          d="M255 380 L260 360 L300 360 L305 380 Z"
          fill="url(#pillarGrad)"
          stroke={goldDark}
          strokeWidth="0.8"
        />

        {/* ===== BEAM (rotates with bouncy easing) ===== */}
        <motion.g
          animate={{ rotate: beamRotation }}
          transition={bouncyTransition}
          style={{ transformOrigin: "280px 130px" }}
        >
          <path
            d="M60 128 C100 120, 180 118, 280 118 C380 118, 460 120, 500 128 L500 138 C460 132, 380 130, 280 130 C180 130, 100 132, 60 138 Z"
            fill="url(#beamGrad)"
            stroke={goldDark}
            strokeWidth="0.8"
          />
          <path
            d="M80 125 C140 119, 220 117, 280 117 C340 117, 420 119, 480 125"
            stroke="#e8d060"
            strokeWidth="0.8"
            fill="none"
            opacity="0.6"
          />
          <circle cx="280" cy="128" r="7" fill={goldLight} stroke={goldDark} strokeWidth="1" />
          <circle cx="280" cy="128" r="3.5" fill="#e8d060" stroke={gold} strokeWidth="0.5" />
          <circle cx="75" cy="133" r="5" fill={goldLight} stroke={goldDark} strokeWidth="0.8" />
          <circle cx="75" cy="133" r="2.5" fill="#e8d060" />
          <circle cx="485" cy="133" r="5" fill={goldLight} stroke={goldDark} strokeWidth="0.8" />
          <circle cx="485" cy="133" r="2.5" fill="#e8d060" />
        </motion.g>

        {/* ===== LEFT CHAINS + BOWL ===== */}
        <motion.g
          animate={{ y: leftY }}
          transition={bouncyTransition}
        >
          <line x1="75" y1="138" x2="30" y2="278" stroke={gold} strokeWidth="2" />
          <line x1="75" y1="138" x2="120" y2="278" stroke={gold} strokeWidth="2" />
          <line x1="75" y1="138" x2="30" y2="278" stroke={goldLight} strokeWidth="0.6" opacity="0.5" />
          <g>
            <path
              d="M18 278 C18 278, 25 310, 75 318 C125 310, 132 278, 132 278 Z"
              fill="url(#bowlGrad)"
              stroke={goldDark}
              strokeWidth="1"
            />
            <ellipse cx="75" cy="278" rx="58" ry="8" fill={goldLight} stroke={goldDark} strokeWidth="0.8" />
            <path
              d="M30 282 C40 305, 65 312, 70 312"
              stroke="rgba(255, 220, 100, 0.35)"
              strokeWidth="2"
              fill="none"
            />
            <ellipse cx="75" cy="280" rx="48" ry="5" fill="rgba(100, 60, 10, 0.15)" />
          </g>
        </motion.g>

        {/* ===== RIGHT CHAINS + BOWL ===== */}
        <motion.g
          animate={{ y: rightY }}
          transition={bouncyTransition}
        >
          <line x1="485" y1="138" x2="440" y2="278" stroke={gold} strokeWidth="2" />
          <line x1="485" y1="138" x2="530" y2="278" stroke={gold} strokeWidth="2" />
          <line x1="485" y1="138" x2="530" y2="278" stroke={goldLight} strokeWidth="0.6" opacity="0.5" />
          <g>
            <path
              d="M428 278 C428 278, 435 310, 485 318 C535 310, 542 278, 542 278 Z"
              fill="url(#bowlGrad)"
              stroke={goldDark}
              strokeWidth="1"
            />
            <ellipse cx="485" cy="278" rx="58" ry="8" fill={goldLight} stroke={goldDark} strokeWidth="0.8" />
            <path
              d="M440 282 C450 305, 475 312, 480 312"
              stroke="rgba(255, 220, 100, 0.35)"
              strokeWidth="2"
              fill="none"
            />
            <ellipse cx="485" cy="280" rx="48" ry="5" fill="rgba(100, 60, 10, 0.15)" />
          </g>
        </motion.g>
      </svg>

      {/* ===== BUTTONS (HTML overlays with pop-in animation) ===== */}

      {/* Left Button */}
      <motion.div
        className="absolute z-20"
        style={{ left: "3%", top: "52%" }}
        animate={{ y: leftY * 0.85 }}
        transition={bouncyTransition}
      >
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: 0.3,
            duration: 0.6,
            ease: [0.68, -0.55, 0.265, 1.55],
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLeftClick}
          onMouseEnter={() => onLeftHover(true)}
          onMouseLeave={() => onLeftHover(false)}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 11,
            letterSpacing: "0.06em",
            color: leftHovered ? "#f5e6c8" : "#e8d5b0",
            background: leftHovered
              ? "radial-gradient(ellipse at center, #5a3a1a 0%, #3d2210 70%, #2a1608 100%)"
              : "radial-gradient(ellipse at center, #4a3015 0%, #33200c 70%, #221408 100%)",
            border: `2px solid ${leftHovered ? "#7a5c38" : "#6b5030"}`,
            borderRadius: "50%",
            width: 110,
            height: 110,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column" as const,
            alignItems: "center",
            justifyContent: "center",
            boxShadow: leftHovered
              ? "0 0 20px rgba(90, 69, 48, 0.5), inset 0 0 15px rgba(90, 69, 48, 0.15), 0 4px 15px rgba(0,0,0,0.3)"
              : "0 0 8px rgba(90, 69, 48, 0.2), inset 0 0 10px rgba(90, 69, 48, 0.08), 0 3px 10px rgba(0,0,0,0.2)",
            transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, color 0.3s ease",
            position: "relative" as const,
            overflow: "hidden",
          }}
        >
          {/* Decorative ring */}
          <span
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "50%",
              border: `1px solid ${leftHovered ? "rgba(122, 92, 56, 0.5)" : "rgba(107, 80, 48, 0.35)"}`,
              pointerEvents: "none",
              transition: "border-color 0.3s ease",
            }}
          />
          {/* Inner decorative ring */}
          <span
            style={{
              position: "absolute",
              inset: 8,
              borderRadius: "50%",
              border: `1px dashed ${leftHovered ? "rgba(122, 92, 56, 0.3)" : "rgba(107, 80, 48, 0.2)"}`,
              pointerEvents: "none",
              transition: "border-color 0.3s ease",
            }}
          />
          <span style={{ position: "relative", zIndex: 1, textTransform: "uppercase" }}>
            {leftLabel}
          </span>
        </motion.button>
      </motion.div>

      {/* Right Button */}
      <motion.div
        className="absolute z-20"
        style={{ right: "3%", top: "52%" }}
        animate={{ y: rightY * 0.85 }}
        transition={bouncyTransition}
      >
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: 0.5,
            duration: 0.6,
            ease: [0.68, -0.55, 0.265, 1.55],
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRightClick}
          onMouseEnter={() => onRightHover(true)}
          onMouseLeave={() => onRightHover(false)}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 11,
            letterSpacing: "0.06em",
            color: rightHovered ? "#f5e6c8" : "#e8d5b0",
            background: rightHovered
              ? "radial-gradient(ellipse at center, #5a3a1a 0%, #3d2210 70%, #2a1608 100%)"
              : "radial-gradient(ellipse at center, #4a3015 0%, #33200c 70%, #221408 100%)",
            border: `2px solid ${rightHovered ? "#7a5c38" : "#6b5030"}`,
            borderRadius: "50%",
            width: 110,
            height: 110,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: rightHovered
              ? "0 0 20px rgba(90, 69, 48, 0.5), inset 0 0 15px rgba(90, 69, 48, 0.15), 0 4px 15px rgba(0,0,0,0.3)"
              : "0 0 8px rgba(90, 69, 48, 0.2), inset 0 0 10px rgba(90, 69, 48, 0.08), 0 3px 10px rgba(0,0,0,0.2)",
            transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, color 0.3s ease",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative ring */}
          <span
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "50%",
              border: `1px solid ${rightHovered ? "rgba(122, 92, 56, 0.5)" : "rgba(107, 80, 48, 0.35)"}`,
              pointerEvents: "none",
              transition: "border-color 0.3s ease",
            }}
          />
          {/* Inner decorative ring */}
          <span
            style={{
              position: "absolute",
              inset: 8,
              borderRadius: "50%",
              border: `1px dashed ${rightHovered ? "rgba(122, 92, 56, 0.3)" : "rgba(107, 80, 48, 0.2)"}`,
              pointerEvents: "none",
              transition: "border-color 0.3s ease",
            }}
          />
          <span style={{ position: "relative", zIndex: 1, textTransform: "uppercase" }}>
            {rightLabel}
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}