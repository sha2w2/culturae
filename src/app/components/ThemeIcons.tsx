import React from "react";

// Standard props for all icons
type IconProps = React.SVGProps<SVGSVGElement>;

// Helper for consistent style (24x24 line art, 2px stroke)
const IconBase = ({ children, className, ...props }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

// ─── HOME PAGE ICONS (Source of Truth) ───

export const MusicIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </IconBase>
);

export const FoodIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z" />
    <path d="M18 8c1-1 1-3-.5-4.5" />
    <path d="M12 8c1-1 1-3-.5-4.5" />
    <path d="M6 8c1-1 1-3-.5-4.5" />
  </IconBase>
);

export const FusionIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M10 2v7.31" />
    <path d="M14 2v7.31" />
    <path d="M8.5 2h7" />
    <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </IconBase>
);

export const GalleryIcon = (props: IconProps) => (
  <IconBase {...props}>
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </IconBase>
);

export const AtlasIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" x2="22" y1="12" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </IconBase>
);

// ─── FUSION LAB & ONBOARDING ICONS (Styled to match Home) ───

export const SweetIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
  </IconBase>
);

export const SavoryIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
  </IconBase>
);

export const CulinaryIcon = (props: IconProps) => (
  <IconBase {...props}>
    {/* Plate & Cutlery */}
    <circle cx="12" cy="12" r="9" />
    <path d="M9 16V8" />
    <path d="M9 13H7" />
    <path d="M15 8v8" />
    <path d="M15 16a2 2 0 0 0 2-2V8" />
  </IconBase>
);

// ─── SMALL ICONS (For ScholarLedger) ───

export const QuizSmallIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="10" opacity="0.5" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </IconBase>
);

export const FusionSmallIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="3" />
    <ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(45 12 12)" opacity="0.5" />
    <ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(135 12 12)" opacity="0.5" />
  </IconBase>
);

export const ForkSmallIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
    <path d="M7 2v20" />
  </IconBase>
);

export const NoteSmallIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </IconBase>
);

export const StarSmallIcon = (props: IconProps) => (
  <IconBase {...props}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </IconBase>
);

// ─── EXPLORER'S DECK ICON ───

export const DeckIcon = (props: IconProps) => (
  <IconBase {...props}>
    {/* Stack of cards / scrolls */}
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <path d="M6 3h12a1 1 0 0 1 1 1v0H5v0a1 1 0 0 1 1-1z" opacity="0.4" />
    <path d="M8 1h8a1 1 0 0 1 1 1v0H7v0a1 1 0 0 1 1-1z" opacity="0.2" />
    {/* Compass rose on top card */}
    <circle cx="12" cy="12" r="3" opacity="0.5" />
    <path d="M12 9v-1M12 16v-1M9 12H8M16 12h-1" />
  </IconBase>
);