import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'symbol';
  theme?: 'dark' | 'light';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  theme = 'dark',
  className = '',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[20px]';

  const bgFill = theme === 'light' ? '#F7F6F0' : '#142D21';
  const stemStroke = theme === 'light' ? '#142D21' : '#F7F6F0';
  const accentStroke = theme === 'light' ? '#254D36' : '#DCE9A5';
  const leafFill = theme === 'light' ? '#788C55' : '#DCE9A5';
  const wordmarkColor = theme === 'light' ? 'text-ivory' : 'text-charcoal';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="8" fill={bgFill} />
        <path
          d="M8 29C13.5 26.5 26.5 26.5 32 29"
          stroke={accentStroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 33C16 31.2 24 31.2 28 33"
          stroke="#788C55"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M20 26V11"
          stroke={stemStroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M20 11L16 15M20 11L24 15"
          stroke={accentStroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 24C20 19.8 16.2 17.8 13.5 18.2C14 21.6 16.8 24 20 24Z"
          fill="#788C55"
        />
        <path
          d="M20 22C20 17.8 23.8 15.8 26.5 16.2C26 19.6 23.2 22 20 22Z"
          fill={leafFill}
          fillOpacity="0.92"
        />
      </svg>

      {variant === 'full' && (
        <span className={`font-sans font-bold tracking-tight leading-none ${textSize} ${wordmarkColor}`}>
          Fasal<span className={theme === 'light' ? 'text-limeaccent' : 'text-forest'}>Sapna</span>
        </span>
      )}
    </span>
  );
};
