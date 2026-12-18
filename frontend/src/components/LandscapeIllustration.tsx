import React from 'react';

export const LandscapeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 640 280"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ksSky" x1="0" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#144E3D" />
        <stop offset="100%" stopColor="#0D3127" />
      </linearGradient>
    </defs>
    <rect width="640" height="280" rx="24" fill="url(#ksSky)" />
    <circle cx="490" cy="88" r="54" fill="#FDE68A" fillOpacity="0.9" />
    <circle cx="490" cy="88" r="78" fill="#FDE68A" fillOpacity="0.16" />
    <path d="M0 220 Q160 115 350 185 Q500 135 640 160 V280 H0 Z" fill="#1B664E" />
    <path d="M0 245 Q220 140 440 225 Q540 185 640 205 V280 H0 Z" fill="#2B8463" />
    <path d="M0 280 Q190 190 420 235 Q550 210 640 232 V280 H0 Z" fill="#124737" />
    <path
      d="M80 280 Q290 205 640 232 M175 280 Q350 222 640 232 M280 280 Q415 240 640 232 M410 280 Q495 254 640 232"
      stroke="#8CD790"
      strokeWidth="3.5"
      strokeOpacity="0.55"
      fill="none"
    />
    {/* Subtle crop stalks */}
    <g stroke="#E1FA9B" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
      <path d="M96 226 V195 M96 210 L88 202 M96 205 L104 197" />
      <path d="M122 232 V202 M122 216 L114 208 M122 211 L130 203" />
      <path d="M148 238 V210 M148 224 L141 217 M148 219 L155 212" />
    </g>
  </svg>
);
