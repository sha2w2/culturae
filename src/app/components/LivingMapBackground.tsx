import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLivingEcosystem } from "./LivingEcosystemProvider";
import { ATLAS_REGIONS } from "../data/atlasData";
import mapImage from "figma:asset/97be1b18adeba7395781ab1593abf2e22f57cb52.png";

/**
 * Living Map Background
 * The Cultural Atlas rendered as a global spatial layer behind all routes.
 *
 * Normal mode: opacity-15, grayscale, sepia(0.3), scale 1.3 for pan room.
 * Shatter mode: opacity-85, vivid color, scale 1.6, trails draw live.
 * Region highlighting: discovered regions glow gold via getRegionStatuses().
 * Camera: Motion animate with duration: 2.5s for pans, 1s for opacity.
 */

function buildCurvedPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const offset = dist * 0.35;
  const cx = mx - (dy / dist) * offset;
  const cy = my + (dx / dist) * offset;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export function LivingMapBackground() {
  const {
    cameraX, cameraY, cameraZoom, mapOpacity,
    shatterActive, shatterTrails, shatterRegionIds,
    discoveredRegions, refreshDiscoveredRegions,
  } = useLivingEcosystem();

  // Refresh discovered regions on mount and when data changes
  useEffect(() => {
    refreshDiscoveredRegions();
    const handler = () => refreshDiscoveredRegions();
    window.addEventListener("culturae-data-update", handler);
    window.addEventListener("storage", handler);
    // Also periodic
    const interval = setInterval(handler, 3000);
    return () => {
      window.removeEventListener("culturae-data-update", handler);
      window.removeEventListener("storage", handler);
      clearInterval(interval);
    };
  }, [refreshDiscoveredRegions]);

  // Camera translation: map is scaled, so we have overflow for panning
  const translateX = (50 - cameraX) * 0.5;
  const translateY = (45 - cameraY) * 0.5;

  // In shatter mode, reduce/remove the desaturating filter
  const filterNormal = "grayscale(100%) sepia(0.3)";
  const filterShatter = "grayscale(20%) sepia(0.15) contrast(1.1)";

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Map Image Layer */}
      <motion.div
        className="absolute inset-0"
        animate={{
          x: `${translateX}%`,
          y: `${translateY}%`,
          opacity: mapOpacity,
          scale: cameraZoom,
        }}
        transition={{
          duration: 2.5,
          ease: "easeInOut",
          opacity: { duration: 1.2, ease: "easeInOut" },
          scale: { duration: 2, ease: "easeInOut" },
        }}
        style={{
          filter: shatterActive ? filterShatter : filterNormal,
          transformOrigin: "center center",
          transition: "filter 1.5s ease-in-out",
        }}
      >
        <img
          src={mapImage}
          alt=""
          className="w-full h-full object-cover select-none"
          draggable={false}
          style={{ minHeight: "100vh" }}
        />
      </motion.div>

      {/* ─── Discovered Region Glow Dots ─── */}
      {discoveredRegions.size > 0 && !shatterActive && (
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ zIndex: 1, opacity: mapOpacity > 0.3 ? 1 : mapOpacity * 4 }}
        >
          <defs>
            <filter id="regionGlow">
              <feGaussianBlur stdDeviation="0.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {Array.from(discoveredRegions).map((regionId) => {
            const region = ATLAS_REGIONS[regionId];
            if (!region) return null;
            return (
              <g key={regionId}>
                <circle
                  cx={region.mapX}
                  cy={region.mapY}
                  r="1.2"
                  fill="rgba(196, 149, 42, 0.4)"
                  filter="url(#regionGlow)"
                >
                  <animate
                    attributeName="r"
                    values="1.2;1.8;1.2"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.4;0.8;0.4"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle
                  cx={region.mapX}
                  cy={region.mapY}
                  r="0.5"
                  fill="#c4952a"
                  opacity="0.7"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* ─── Shatter Mode: Full-Screen Fusion Trails ─── */}
      <AnimatePresence>
        {shatterActive && (
          <>
            {/* Dramatic vignette */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              style={{
                background: "radial-gradient(ellipse at center, transparent 20%, rgba(26,16,5,0.5) 80%, rgba(10,5,0,0.7) 100%)",
                zIndex: 4,
              }}
            />

            {/* Shatter region endpoint markers */}
            <motion.svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              style={{ zIndex: 5 }}
            >
              <defs>
                <filter id="shatterGlow">
                  <feGaussianBlur stdDeviation="0.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="trailInkBleed">
                  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" />
                  <feGaussianBlur stdDeviation="0.15" />
                </filter>
                <linearGradient id="trailGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#c4952a" />
                  <stop offset="50%" stopColor="#e8c44a" />
                  <stop offset="100%" stopColor="#c4952a" />
                </linearGradient>
              </defs>

              {/* Draw fusion trail lines with ink-bleed effect */}
              {shatterTrails.map((trail, i) => {
                const path = buildCurvedPath(trail.fromX, trail.fromY, trail.toX, trail.toY);
                return (
                  <g key={trail.id}>
                    {/* Wide outer glow */}
                    <motion.path
                      d={path}
                      fill="none"
                      stroke="rgba(196, 149, 42, 0.15)"
                      strokeWidth="2.5"
                      filter="url(#shatterGlow)"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 2.0, ease: "easeInOut", delay: 0.6 + i * 0.15 }}
                    />
                    {/* Medium ink-bleed glow */}
                    <motion.path
                      d={path}
                      fill="none"
                      stroke="rgba(232, 196, 74, 0.35)"
                      strokeWidth="1.2"
                      filter="url(#trailInkBleed)"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 2.0, ease: "easeInOut", delay: 0.7 + i * 0.15 }}
                    />
                    {/* Core bright line */}
                    <motion.path
                      d={path}
                      fill="none"
                      stroke="url(#trailGold)"
                      strokeWidth="0.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.8, ease: "easeInOut", delay: 0.8 + i * 0.15 }}
                    />
                  </g>
                );
              })}

              {/* Region endpoint pulsing dots */}
              {shatterRegionIds.map((regionId, i) => {
                const region = ATLAS_REGIONS[regionId];
                if (!region) return null;
                return (
                  <g key={regionId}>
                    {/* Outer pulse ring */}
                    <motion.circle
                      cx={region.mapX}
                      cy={region.mapY}
                      r="2"
                      fill="none"
                      stroke="#c4952a"
                      strokeWidth="0.3"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.5, 1], opacity: [0, 0.8, 0.4] }}
                      transition={{ delay: 0.3 + i * 0.2, duration: 1.2, ease: "easeOut" }}
                    />
                    {/* Inner bright dot */}
                    <motion.circle
                      cx={region.mapX}
                      cy={region.mapY}
                      r="1"
                      fill="#e8c44a"
                      filter="url(#shatterGlow)"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.4 + i * 0.2, duration: 0.6 }}
                    />
                    {/* Region label */}
                    <motion.text
                      x={region.mapX}
                      y={region.mapY - 2.5}
                      textAnchor="middle"
                      fill="#f4ece0"
                      fontSize="1.5"
                      fontFamily="'Cinzel', serif"
                      initial={{ opacity: 0, y: region.mapY - 1 }}
                      animate={{ opacity: 1, y: region.mapY - 2.5 }}
                      transition={{ delay: 1.0 + i * 0.2, duration: 0.8 }}
                    >
                      {region.displayName}
                    </motion.text>
                  </g>
                );
              })}
            </motion.svg>

            {/* "Fusion Trail Connected" banner */}
            <motion.div
              className="absolute bottom-12 left-0 right-0 flex justify-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              style={{ zIndex: 6 }}
            >
              <div
                className="px-8 py-4 rounded-xl border-2 border-[#c4952a]/40 shadow-2xl"
                style={{
                  background: "rgba(26, 16, 5, 0.85)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <p
                  className="text-center"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "1.1rem",
                    color: "#e8c44a",
                    letterSpacing: "0.15em",
                    textShadow: "0 0 20px rgba(232, 196, 74, 0.5)",
                  }}
                >
                  FUSION TRAIL CONNECTED
                </p>
                <p
                  className="text-center mt-1"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: "0.8rem",
                    color: "rgba(244, 236, 224, 0.7)",
                    fontStyle: "italic",
                  }}
                >
                  &ldquo;Ex pluribus unum&rdquo; &mdash; Out of many, one
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}