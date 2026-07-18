import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'icon' | 'full';
  className?: string;
  linkTo?: string;
}

const sizeMap = {
  sm: { icon: 32, text: 'text-lg', gap: 'gap-2' },
  md: { icon: 40, text: 'text-xl', gap: 'gap-2.5' },
  lg: { icon: 56, text: 'text-3xl', gap: 'gap-3' },
  xl: { icon: 80, text: 'text-5xl', gap: 'gap-4' },
};

const LogoIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      {/* Deeper, richer gradient — indigo → violet → magenta */}
      <linearGradient id="logo-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="55%" stopColor="#8b5cf6" />
        <stop offset="100%" stopColor="#d946ef" />
      </linearGradient>

      {/* Stronger top shine for glassy look */}
      <linearGradient id="logo-shine" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="white" stopOpacity="0.35" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </linearGradient>

      {/* Subtle inner border for depth */}
      <linearGradient id="logo-border" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="white" stopOpacity="0.4" />
        <stop offset="100%" stopColor="white" stopOpacity="0.05" />
      </linearGradient>
    </defs>

    {/* Background with rounded corners */}
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#logo-grad)" />

    {/* Glossy top highlight */}
    <rect x="2" y="2" width="44" height="22" rx="12" fill="url(#logo-shine)" />

    {/* Subtle 1px inner border for polish */}
    <rect
      x="2.5"
      y="2.5"
      width="43"
      height="43"
      rx="11.5"
      fill="none"
      stroke="url(#logo-border)"
      strokeWidth="1"
    />

    {/* Play triangle */}
    <path d="M19 15 L19 33 L33 24 Z" fill="white" />

    {/* Speech bubble dots */}
    <circle cx="35" cy="33" r="2" fill="white" opacity="0.9" />
    <circle cx="38" cy="37" r="1.3" fill="white" opacity="0.65" />
  </svg>
);

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'full',
  className = '',
  linkTo = '/dashboard',
}) => {
  const { icon: iconSize, text: textSize, gap } = sizeMap[size];

  const content = (
    <div className={`inline-flex items-center ${gap} ${className}`}>
      {/* Icon with dual-tone glow */}
      <div className="relative flex-shrink-0" style={{ width: iconSize, height: iconSize }}>
        {/* Ambient violet glow */}
        <div className="absolute inset-0 bg-violet-500/40 blur-xl rounded-2xl" />
        {/* Warm magenta accent glow */}
        <div className="absolute inset-0 bg-fuchsia-500/20 blur-2xl rounded-2xl" />
        <div className="relative">
          <LogoIcon size={iconSize} />
        </div>
      </div>

      {/* Wordmark */}
      {variant === 'full' && (
        <span className={`font-display font-bold tracking-tight ${textSize}`}>
          <span className="text-white">Narrate</span>
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            MM
          </span>
        </span>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="hover:opacity-90 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
};