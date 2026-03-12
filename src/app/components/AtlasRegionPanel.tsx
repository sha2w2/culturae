import { motion } from "motion/react";
import { X, BookmarkPlus, Check } from "lucide-react";
import type { AtlasRegion } from "../data/atlasData";
import { ShareMenu } from "./ShareMenu";
import { buildRegionShareData } from "../utils/sharing";
import { playClick, playReveal } from "../utils/sounds";

interface AtlasRegionPanelProps {
  region: AtlasRegion;
  isSaved: boolean;
  onClose: () => void;
  onSaveToJournal: () => void;
}

export function AtlasRegionPanel({ region, isSaved, onClose, onSaveToJournal }: AtlasRegionPanelProps) {
  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={() => playReveal()}
      className="fixed right-0 top-0 bottom-0 w-full md:w-[420px] z-[100] overflow-y-auto"
      style={{
        background: "var(--culturae-parchment)",
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(90, 66, 37, 0.05) 24px, rgba(90, 66, 37, 0.05) 25px)",
        boxShadow: "inset 0 12px 20px -8px rgba(90,66,37,0.25), inset 0 -12px 20px -8px rgba(90,66,37,0.25), -8px 0 24px rgba(0,0,0,0.3)",
      }}
    >
      {/* Scroll edge top */}
      <div
        className="sticky top-0 z-10 h-6"
        style={{
          background: "linear-gradient(to bottom, #e0d4c0 0%, #ede3d2 60%, transparent 100%)",
          borderBottom: "1px solid rgba(90,66,37,0.15)",
          borderRadius: "0 0 50% 50% / 0 0 8px 8px",
        }}
      />

      <div className="px-6 pb-8 pt-2">
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <div className="flex-1">
            <p
              className="uppercase tracking-widest mb-1"
              style={{
                fontFamily: "Arial, sans-serif",
                color: "var(--culturae-gold)",
                fontSize: "0.6rem",
                letterSpacing: "0.15em",
              }}
            >
              {region.continent} / {region.direction === "center" ? "" : region.direction}
            </p>
            <h2
              style={{
                fontFamily: "'Cinzel', serif",
                color: "var(--culturae-ink)",
                letterSpacing: "0.08em",
                fontSize: "1.5rem",
              }}
            >
              {region.displayName}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <ShareMenu
              data={buildRegionShareData(
                region.displayName,
                `${region.signatureDish} | ${region.signatureGenres.join(", ")}`
              )}
              size={14}
            />
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-c-sepia/10 hover:bg-c-sepia/20 transition-colors ml-3 mt-1 shrink-0"
            >
              <X size={18} className="text-c-sepia" />
            </button>
          </div>
        </div>

        {/* Latin inscription */}
        <div className="mb-5 pb-3 border-b border-c-gold/30">
          <p
            className="italic mb-0.5"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "var(--culturae-sepia)",
              fontSize: "1.1rem",
            }}
          >
            &ldquo;{region.latinPhrase}&rdquo;
          </p>
          <p
            className="italic"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "var(--culturae-sepia-light)",
              fontSize: "0.85rem",
            }}
          >
            {region.latinTranslation}
          </p>
        </div>

        {/* Signature Dish */}
        <Section title="Signature Dish" delay={0}>
          <h4
            style={{
              fontFamily: "'Cinzel', serif",
              color: "var(--culturae-sepia)",
              fontSize: "0.9rem",
              marginBottom: "0.4rem",
            }}
          >
            {region.signatureDish}
          </h4>
          <p style={bodyStyle}>{region.dishDescription}</p>
        </Section>

        {/* Cold Dish */}
        <Section title="Cold Counterpart" delay={0.05}>
          <p style={bodyStyle}>{region.coldDish}</p>
        </Section>

        {/* Flavor Logic */}
        <Section title="Flavor Logic" delay={0.1}>
          <p style={{ ...bodyStyle, fontStyle: "italic" }}>{region.flavorLogic}</p>
        </Section>

        {/* Music */}
        <Section title="Musical Heritage" delay={0.15}>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {region.signatureGenres.map((genre) => (
              <span
                key={genre}
                className="px-2 py-0.5 rounded bg-c-sepia/10 border border-c-sepia/20"
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: "0.7rem",
                  color: "var(--culturae-sepia)",
                }}
              >
                {genre}
              </span>
            ))}
          </div>
          <h4
            style={{
              fontFamily: "'Cinzel', serif",
              color: "var(--culturae-sepia)",
              fontSize: "0.8rem",
              marginBottom: "0.3rem",
            }}
          >
            Iconic Instrument
          </h4>
          <p style={{ ...bodyStyle, marginBottom: "0.75rem" }}>{region.iconicInstrument}</p>
          <p style={bodyStyle}>{region.musicDescription}</p>
        </Section>

        {/* Personality Match */}
        <Section title="Personality Match" delay={0.2}>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {region.personalityMatch.map((trait) => (
              <span
                key={trait}
                className="px-2 py-0.5 rounded-full bg-c-gold-light/15 border border-c-gold-light/30"
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: "0.7rem",
                  color: "var(--culturae-gold)",
                }}
              >
                {trait}
              </span>
            ))}
          </div>
        </Section>

        {/* Acquisition Bridge */}
        <Section title="Your Bridge" delay={0.25}>
          <p
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "var(--culturae-warm)",
              fontSize: "0.95rem",
              fontStyle: "italic",
              lineHeight: 1.6,
            }}
          >
            {region.acquisitionBridge}
          </p>
        </Section>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 space-y-3"
        >
          <motion.button
            whileHover={{ scale: isSaved ? 1 : 1.02 }}
            whileTap={{ scale: isSaved ? 1 : 0.98 }}
            onClick={() => { playClick(); onSaveToJournal(); }}
            disabled={isSaved}
            className={`w-full px-6 py-3 border-2 rounded-lg shadow-lg transition-colors flex items-center justify-center gap-2 ${
              isSaved
                ? "bg-c-gold-light/20 border-c-gold-light/40 text-c-gold cursor-default"
                : "bg-c-gold border-c-gold-dark text-c-parchment hover:bg-c-gold-dark"
            }`}
            style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", letterSpacing: "0.05em" }}
          >
            {isSaved ? (
              <>
                <Check size={16} />
                Saved to Journal
              </>
            ) : (
              <>
                <BookmarkPlus size={16} />
                Save this Region to Journal
              </>
            )}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { playClick(); onClose(); }}
            className="w-full px-6 py-3 bg-c-parchment-dark text-c-sepia border-2 border-c-sepia/30 rounded-lg shadow-lg hover:bg-c-parchment-mid transition-colors"
            style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", letterSpacing: "0.05em" }}
          >
            Close Scroll
          </motion.button>
        </motion.div>
      </div>

      {/* Scroll edge bottom */}
      <div
        className="sticky bottom-0 z-10 h-6"
        style={{
          background: "linear-gradient(to top, #e0d4c0 0%, #ede3d2 60%, transparent 100%)",
          borderTop: "1px solid rgba(90,66,37,0.15)",
          borderRadius: "50% 50% 0 0 / 8px 8px 0 0",
        }}
      />
    </motion.div>
  );
}

const bodyStyle: React.CSSProperties = {
  fontFamily: "Arial, sans-serif",
  color: "var(--culturae-warm)",
  fontSize: "0.82rem",
  lineHeight: 1.65,
};

function Section({
  title,
  delay,
  children,
}: {
  title: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="mb-5"
    >
      <h3
        className="mb-2 pb-1.5 border-b border-c-gold/20"
        style={{
          fontFamily: "'Cinzel', serif",
          color: "var(--culturae-ink)",
          fontSize: "0.85rem",
          letterSpacing: "0.06em",
        }}
      >
        {title}
      </h3>
      {children}
    </motion.div>
  );
}