import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Share2 } from "lucide-react";
import { type ShareData, buildShareText } from "../utils/sharing";
import { playClick, playSuccess } from "../utils/sounds";

interface ShareMenuProps {
  data: ShareData;
  size?: number;
  className?: string;
}

// Ornate SVG divider matching the app's styling language
const OrnateMinDivider = () => (
  <svg viewBox="0 0 200 12" className="w-32 h-auto mx-auto" fill="none">
    <line x1="10" y1="6" x2="80" y2="6" stroke="#c4952a" strokeWidth="0.6" opacity="0.4" />
    <path d="M95 2 L100 6 L95 10 L90 6 Z" fill="#c4952a" opacity="0.35" />
    <line x1="110" y1="6" x2="190" y2="6" stroke="#c4952a" strokeWidth="0.6" opacity="0.4" />
  </svg>
);

export function ShareMenu({ data, size = 16, className = "" }: ShareMenuProps) {
  const [open, setOpen] = useState(false);
  const [shareAttempted, setShareAttempted] = useState(false);
  const [copyLabel, setCopyLabel] = useState<"default" | "success" | "fail">("default");
  const ref = useRef<HTMLDivElement>(null);
  const autoCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyRevertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (autoCloseTimer.current) clearTimeout(autoCloseTimer.current);
      if (copyRevertTimer.current) clearTimeout(copyRevertTimer.current);
    };
  }, []);

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        closeAndReset();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const closeAndReset = useCallback(() => {
    setOpen(false);
    // Reset state after exit animation completes
    setTimeout(() => {
      setShareAttempted(false);
      setCopyLabel("default");
    }, 250);
    if (autoCloseTimer.current) {
      clearTimeout(autoCloseTimer.current);
      autoCloseTimer.current = null;
    }
  }, []);

  // Platform button click (X, Facebook, Instagram, TikTok)
  const handlePlatformClick = () => {
    playClick();
    setShareAttempted(true);
    // Auto-close after 3 seconds
    autoCloseTimer.current = setTimeout(() => {
      closeAndReset();
    }, 3000);
  };

  // Copy Link — fully functional with fallback
  const handleCopyLink = async () => {
    playClick();
    const shareText = buildShareText(data);
    let success = false;

    // Attempt 1: Clipboard API
    try {
      await navigator.clipboard.writeText(shareText);
      success = true;
    } catch {
      // Attempt 2: textarea fallback
      try {
        const ta = document.createElement("textarea");
        ta.value = shareText;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        ta.style.top = "-9999px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        success = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        success = false;
      }
    }

    if (success) {
      playSuccess();
      setCopyLabel("success");
    } else {
      setCopyLabel("fail");
    }

    // Revert label after 1.5s
    if (copyRevertTimer.current) clearTimeout(copyRevertTimer.current);
    copyRevertTimer.current = setTimeout(() => {
      setCopyLabel("default");
    }, 1500);
  };

  const copyButtonLabel =
    copyLabel === "success"
      ? "Copied to Scroll"
      : copyLabel === "fail"
        ? "Copy Unavailable"
        : "Copy Link";

  const copyButtonColor =
    copyLabel === "fail" ? "#8b6914" : "#3a2a1a";

  const platforms = [
    { key: "x", label: "Share on X", icon: "\u{1D54F}" },
    { key: "facebook", label: "Facebook", icon: "f" },
    { key: "instagram", label: "Instagram", icon: "\u{1F4F7}" },
    { key: "tiktok", label: "TikTok", icon: "\u266A" },
  ];

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          playClick();
          if (open) {
            closeAndReset();
          } else {
            setOpen(true);
          }
        }}
        className="w-8 h-8 rounded-full bg-[#ede3d2] border border-[#5a4225]/20 flex items-center justify-center hover:bg-[#e4d7c0] transition-colors"
        title="Share"
      >
        <Share2 size={size} className="text-[#5a4225]" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -5 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 bg-[#f4ece0] border-2 border-[#5a4225]/20 rounded-lg shadow-xl z-50 min-w-[200px] overflow-hidden"
          >
            <AnimatePresence mode="wait">
              {!shareAttempted ? (
                /* ── Platform List ── */
                <motion.div
                  key="platforms"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="py-1"
                >
                  {platforms.map((item) => (
                    <button
                      key={item.key}
                      onClick={handlePlatformClick}
                      className="w-full px-4 py-2 text-left text-xs flex items-center gap-2 hover:bg-[#ede3d2] transition-colors"
                      style={{ fontFamily: "'Cormorant Garamond', serif", color: "#3a2a1a", fontSize: "13px" }}
                    >
                      <span className="w-5 text-center" style={{ fontSize: "0.85rem" }}>
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  ))}

                  {/* Divider */}
                  <div className="mx-3 my-1 h-px bg-[#5a4225]/10" />

                  {/* Copy Link — always functional */}
                  <button
                    onClick={handleCopyLink}
                    className="w-full px-4 py-2 text-left text-xs flex items-center gap-2 hover:bg-[#ede3d2] transition-colors"
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      color: copyButtonColor,
                      fontSize: "13px",
                      opacity: copyLabel === "fail" ? 0.6 : 1,
                    }}
                  >
                    <span className="w-5 text-center" style={{ fontSize: "0.85rem" }}>
                      {copyLabel === "success" ? "\u2713" : "\u{1F4CB}"}
                    </span>
                    {copyButtonLabel}
                  </button>
                </motion.div>
              ) : (
                /* ── Prototype Message ── */
                <motion.div
                  key="message"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="px-5 py-5 flex flex-col items-center gap-3"
                >
                  <OrnateMinDivider />
                  <p
                    className="text-center leading-relaxed"
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      fontStyle: "italic",
                      fontSize: "13px",
                      color: "#c4952a",
                      lineHeight: 1.6,
                    }}
                  >
                    Social sharing is activated in the full release of Culturae. This prototype
                    demonstrates the complete sharing interface and user flow.
                  </p>
                  <OrnateMinDivider />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
