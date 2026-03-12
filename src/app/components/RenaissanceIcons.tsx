import { SVGProps } from "react";

export function CulinaryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
      {/* Plate */}
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      
      {/* Knife */}
      <path d="M70 25 L70 75 M70 75 Q70 80 65 80 L65 25 Q65 20 70 25" fill="none" stroke="currentColor" strokeWidth="2" />
      
      {/* Fork */}
      <path d="M30 75 L30 45 M25 25 Q25 45 30 45 M35 25 Q35 45 30 45 M30 45 L30 80" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M25 25 L25 35 M30 25 L30 35 M35 25 L35 35" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function MusicIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
      {/* Stylized Treble Clef-like shape */}
      <path 
        d="M40 75 Q30 75 30 65 Q30 55 40 50 L55 35 Q65 25 55 15 Q45 5 35 15 L35 85 Q35 95 45 95 Q55 95 55 85 Q55 75 45 75 Z" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
      />
      <path d="M40 50 L40 85" fill="none" stroke="currentColor" strokeWidth="2" />
      
      {/* A note */}
      <circle cx="70" cy="70" r="8" fill="currentColor" opacity="0.8" />
      <path d="M78 70 L78 30 Q78 20 88 25" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function SweetIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
      {/* Honey Pot / Amphora */}
      <path 
        d="M35 30 L65 30 L70 45 Q75 65 65 85 L35 85 Q25 65 30 45 Z" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
      />
      <path d="M35 30 Q50 35 65 30" fill="none" stroke="currentColor" strokeWidth="1" />
      
      {/* Drop */}
      <path d="M50 45 Q45 55 50 65 Q55 55 50 45" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function SavoryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
      {/* Meat on bone */}
      <path 
        d="M25 65 Q15 55 25 45 L65 25 Q75 20 85 30 Q95 40 85 50 L45 85 Q35 95 25 85" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
      />
      {/* Bone sticking out */}
      <path d="M65 25 L80 15 M80 15 Q85 10 90 15 Q95 20 90 25 L85 30" fill="none" stroke="currentColor" strokeWidth="2" />
      
      {/* Texture lines */}
      <path d="M35 65 Q45 55 55 65" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path d="M45 55 Q55 45 65 55" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}
