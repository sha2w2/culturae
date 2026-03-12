export function BrainIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sketch-style brain illustration */}
      <g stroke="#5a3a1a" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
        {/* Left hemisphere */}
        <path d="M60 25 C45 22, 30 28, 28 40 C25 35, 18 38, 20 48 C15 50, 14 58, 20 62 C16 66, 18 76, 26 78 C24 84, 30 92, 40 90 C44 96, 55 98, 60 92" strokeDasharray="2,1" />
        {/* Right hemisphere */}
        <path d="M60 25 C75 22, 90 28, 92 40 C95 35, 102 38, 100 48 C105 50, 106 58, 100 62 C104 66, 102 76, 94 78 C96 84, 90 92, 80 90 C76 96, 65 98, 60 92" strokeDasharray="2,1" />
        {/* Center line */}
        <path d="M60 25 L60 92" strokeDasharray="3,3" opacity="0.5" />
        {/* Brain folds - left */}
        <path d="M35 45 C40 42, 50 44, 55 48" strokeDasharray="2,2" opacity="0.6" />
        <path d="M30 58 C38 54, 48 56, 55 60" strokeDasharray="2,2" opacity="0.6" />
        <path d="M32 72 C40 68, 50 70, 56 74" strokeDasharray="2,2" opacity="0.6" />
        {/* Brain folds - right */}
        <path d="M85 45 C80 42, 70 44, 65 48" strokeDasharray="2,2" opacity="0.6" />
        <path d="M90 58 C82 54, 72 56, 65 60" strokeDasharray="2,2" opacity="0.6" />
        <path d="M88 72 C80 68, 70 70, 64 74" strokeDasharray="2,2" opacity="0.6" />
        {/* Brain stem */}
        <path d="M55 92 C55 100, 52 108, 50 112" strokeDasharray="2,1" />
        <path d="M65 92 C65 100, 68 108, 70 112" strokeDasharray="2,1" />
        <path d="M50 112 C55 115, 65 115, 70 112" strokeDasharray="2,1" />
      </g>
    </svg>
  );
}
