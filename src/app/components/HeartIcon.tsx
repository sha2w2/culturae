export function HeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sketch-style anatomical heart illustration */}
      <g stroke="#5a3a1a" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
        {/* Main heart shape - anatomical style */}
        <path d="M60 95 C40 78, 15 65, 20 42 C22 32, 32 24, 42 26 C50 28, 56 34, 60 42 C64 34, 70 28, 78 26 C88 24, 98 32, 100 42 C105 65, 80 78, 60 95Z" strokeDasharray="2,1" />
        {/* Aorta */}
        <path d="M50 32 C48 22, 42 16, 35 14 C30 13, 26 16, 28 22" strokeDasharray="2,2" opacity="0.7" />
        <path d="M55 30 C54 20, 56 14, 60 12 C64 10, 68 14, 66 20" strokeDasharray="2,2" opacity="0.7" />
        <path d="M70 32 C72 22, 78 16, 82 18 C86 20, 84 26, 80 28" strokeDasharray="2,2" opacity="0.7" />
        {/* Ventricle lines */}
        <path d="M45 50 C50 55, 55 60, 58 70" strokeDasharray="3,2" opacity="0.5" />
        <path d="M75 50 C70 55, 65 60, 62 70" strokeDasharray="3,2" opacity="0.5" />
        {/* Detail sketchy lines */}
        <path d="M35 55 C40 52, 48 54, 52 58" strokeDasharray="2,3" opacity="0.4" />
        <path d="M85 55 C80 52, 72 54, 68 58" strokeDasharray="2,3" opacity="0.4" />
        <path d="M42 70 C48 66, 54 68, 58 74" strokeDasharray="2,3" opacity="0.4" />
        <path d="M78 70 C72 66, 66 68, 62 74" strokeDasharray="2,3" opacity="0.4" />
      </g>
    </svg>
  );
}
