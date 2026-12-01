import React from 'react';
import { GarmentCategory } from '../types/apparel';

interface GarmentVectorIllustrationProps {
  category: GarmentCategory;
  colorHex: string;
  brand: string;
  titleUz: string;
}

export const GarmentVectorIllustration: React.FC<GarmentVectorIllustrationProps> = ({
  category,
  colorHex,
  brand,
  titleUz,
}) => {
  const isLight =
    colorHex.toLowerCase() === '#efece4' ||
    colorHex.toLowerCase() === '#f3f1ec' ||
    colorHex.toLowerCase() === '#ffffff';

  const strokeColor = isLight ? '#A8A29E' : 'rgba(255,255,255,0.22)';

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#F1EFEA] to-[#E6E3DC] dark:from-[#1A1E26] dark:to-[#13161D] p-6 select-none">
      <svg
        viewBox="0 0 240 200"
        className="w-full max-w-[190px] h-auto drop-shadow-[0_12px_18px_rgba(0,0,0,0.14)]"
        aria-label={`${brand} ${titleUz}`}
      >
        {/* Minimalist wooden hanger hook */}
        <path
          d="M120 14 C120 8, 126 6, 128 11 C129 15, 122 18, 120 22 L120 26"
          fill="none"
          stroke="#78716C"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {category === 'shim' ? (
          <g>
            {/* Trousers silhouette */}
            <path
              d="M78 34 L162 34 L170 176 L132 176 L120 92 L108 176 L70 176 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <line x1="78" y1="45" x2="162" y2="45" stroke={strokeColor} strokeWidth="1.2" />
            <line x1="120" y1="34" x2="120" y2="74" stroke={strokeColor} strokeWidth="1.2" />
          </g>
        ) : category === 'sviter' ? (
          <g>
            {/* Shirt / Sweater silhouette */}
            <path
              d="M88 32 L120 42 L152 32 L192 58 L178 158 L156 158 L156 84 L154 170 L86 170 L84 84 L84 158 L62 158 L48 58 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Collar */}
            <path
              d="M92 32 Q120 54 148 32"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
            />
          </g>
        ) : (
          <g>
            {/* Tailored Jacket / Coat silhouette */}
            <path
              d="M88 32 L120 46 L152 32 L194 56 L184 166 L160 166 L156 86 L154 176 L86 176 L84 86 L80 166 L56 166 L46 56 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Lapels */}
            <path
              d="M92 34 L118 98 L102 68 Z M148 34 L122 98 L138 68 Z"
              fill="rgba(0,0,0,0.12)"
            />
            <line x1="120" y1="98" x2="120" y2="176" stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="120" cy="116" r="2.6" fill="#44403C" />
            <circle cx="120" cy="142" r="2.6" fill="#44403C" />
          </g>
        )}
      </svg>

      <div className="mt-2 text-[11px] font-medium text-stone-500 dark:text-zinc-400 text-center">
        {brand} · Bichim eskizi
      </div>
    </div>
  );
};
