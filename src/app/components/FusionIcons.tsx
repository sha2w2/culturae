import React from "react";

export const SweetIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Amphora / Honey Pot */}
    <path d="M30 35 C 30 20, 70 20, 70 35 C 70 55, 80 60, 80 80 C 80 90, 20 90, 20 80 C 20 60, 30 55, 30 35 Z" />
    <path d="M30 35 L 70 35" />
    <ellipse cx="50" cy="25" rx="20" ry="5" />
    
    {/* Drop of Honey/Nectar */}
    <path d="M50 45 Q 55 55, 50 65 Q 45 55, 50 45 Z" fill="currentColor" stroke="none" opacity="0.6" />
    
    {/* Decorative shine */}
    <path d="M35 55 Q 40 65, 35 75" opacity="0.5" />
  </svg>
);

export const SavoryIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Bone */}
    <path d="M20 50 L 35 50" strokeWidth="6" />
    <circle cx="15" cy="45" r="6" />
    <circle cx="15" cy="55" r="6" />

    {/* Meat Section */}
    <path d="M35 50 Q 50 20, 80 35 Q 95 50, 80 65 Q 50 80, 35 50" />
    
    {/* Steam / Aroma */}
    <path d="M50 25 Q 55 15, 60 25" opacity="0.6" />
    <path d="M65 20 Q 70 10, 75 20" opacity="0.6" />
    
    {/* Texture lines */}
    <path d="M45 50 Q 55 45, 65 50" opacity="0.5" />
    <path d="M50 60 Q 60 55, 70 60" opacity="0.5" />
  </svg>
);

export const MusicIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Lyre Frame */}
    <path d="M30 20 C 10 40, 10 80, 30 90 L 70 90 C 90 80, 90 40, 70 20" />
    <path d="M30 20 L 70 20" strokeWidth="4" />
    
    {/* Strings */}
    <line x1="40" y1="20" x2="40" y2="85" strokeWidth="1" />
    <line x1="50" y1="20" x2="50" y2="85" strokeWidth="1" />
    <line x1="60" y1="20" x2="60" y2="85" strokeWidth="1" />
    
    {/* Bridge */}
    <path d="M35 85 L 65 85" strokeWidth="4" />
  </svg>
);
