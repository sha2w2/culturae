import { Outlet } from "react-router";
import { motion } from "motion/react";
import { LivingMapBackground } from "./LivingMapBackground";
import { ArtifactOverlay, OrnateCorners } from "./ArtifactOverlay";
import { SoundToggle } from "./SoundToggle";
import { ScholarLedger } from "./ScholarLedger";
import { LivingEcosystemProvider, useLivingEcosystem } from "./LivingEcosystemProvider";

/**
 * LivingLayout
 * Global layout wrapping all routes. Renders (in z-order):
 *
 * z-0:  LivingMapBackground (persistent atlas map, reactive camera)
 * z-1:  Parchment wash (fades during shatter mode to reveal the map)
 * z-5:  ArtifactOverlay (candlelight, dust, grain)
 * z-10: Page content (via Outlet) — hidden during shatter
 * z-20: OrnateCorners
 * z-45: ScholarLedger (collapsible sidebar)
 * z-50: SoundToggle (fixed position)
 */

export function LivingLayout() {
  return (
    <LivingEcosystemProvider>
      <LivingLayoutInner />
    </LivingEcosystemProvider>
  );
}

function LivingLayoutInner() {
  const { shatterActive } = useLivingEcosystem();

  return (
    <div className="min-h-screen relative" style={{ background: "var(--culturae-cover)" }}>
      {/* Layer 0: Living Map Background */}
      <LivingMapBackground />

      {/* Layer 1: Parchment wash — fades away during shatter to reveal the map */}
      <motion.div
        className="fixed inset-0 pointer-events-none"
        animate={{
          opacity: shatterActive ? 0 : 1,
        }}
        transition={{ duration: shatterActive ? 0.8 : 1.2, ease: "easeInOut" }}
        style={{
          background: "rgba(216, 203, 181, 0.88)",
          zIndex: 1,
        }}
      />

      {/* Layer 5: Atmospheric Overlays — hidden during shatter */}
      <motion.div
        style={{ zIndex: 5 }}
        className="fixed inset-0 pointer-events-none"
        animate={{ opacity: shatterActive ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <ArtifactOverlay />
      </motion.div>

      {/* Layer 20: Ornate Corners — subtle during shatter */}
      <motion.div
        style={{ zIndex: 20 }}
        className="fixed inset-0 pointer-events-none"
        animate={{ opacity: shatterActive ? 0.2 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <OrnateCorners />
      </motion.div>

      {/* Layer 10: Page Content — fades during shatter */}
      <motion.div
        className="relative"
        style={{ zIndex: 10 }}
        animate={{
          opacity: shatterActive ? 0 : 1,
          scale: shatterActive ? 0.95 : 1,
        }}
        transition={{
          duration: shatterActive ? 0.6 : 0.8,
          ease: "easeInOut",
        }}
      >
        <Outlet />
      </motion.div>

      {/* Layer 45: Scholar's Ledger */}
      <ScholarLedger />

      {/* Layer 50: Sound Toggle */}
      <SoundToggle />
    </div>
  );
}
