import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export const KisanShieldLogo: React.FC<LogoProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#113C30" />
    <path
      d="M32 9L13 17V30.5C13 43.25 21.15 54.45 32 57.5C42.85 54.45 51 43.25 51 30.5V17L32 9Z"
      fill="#15805A"
      stroke="#E1FA9B"
      strokeWidth="2.5"
    />
    <path d="M32 44.5C32 34 37 26 45 22C43.5 32.5 38.5 40 32 44.5Z" fill="#E1FA9B" />
    <path d="M32 44.5C32 35 26.5 28 19.5 25C21 34 26 40.5 32 44.5Z" fill="#A7F3D0" />
    <path d="M32 21V46" stroke="#113C30" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
