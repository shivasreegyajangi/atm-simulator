'use client';

import React from 'react';

interface LloydsLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const LloydsLogo: React.FC<LloydsLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { box: 'w-6 h-6', horse: 'w-4 h-4', text: 'text-xs' },
    md: { box: 'w-8 h-8', horse: 'w-6 h-6', text: 'text-sm' },
    lg: { box: 'w-12 h-12', horse: 'w-8 h-8', text: 'text-base' },
    xl: { box: 'w-16 h-16', horse: 'w-12 h-12', text: 'text-xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Iconic Lloyds Bank White Card with Rearing Black Horse */}
      <div
        className={`${currentSize.box} rounded-lg bg-white shadow-md flex items-center justify-center p-1 border border-neutral-200 transition-transform duration-300 hover:scale-105`}
      >
        <svg
          viewBox="0 0 120 120"
          className={`${currentSize.horse} text-neutral-950`}
          fill="currentColor"
        >
          {/* Authentic Rearing Black Horse silhouette */}
          <path d="M78.6,18.2 C75.2,14.8 69.8,13.2 64.9,14.5 C60.3,15.7 56.8,19.3 55.4,23.8 C52.9,21.3 49.0,20.2 45.4,21.3 C39.9,22.9 37.4,28.8 37.9,34.5 C34.9,32.4 30.9,31.9 27.4,33.1 C22.4,34.8 19.4,39.9 19.9,45.2 C19.3,49.4 21.0,53.6 24.4,56.2 C22.3,58.8 21.3,62.2 21.8,65.6 C22.4,69.7 25.1,73.1 28.9,74.7 C27.5,77.2 27.2,80.2 28.1,83.0 C29.4,87.0 32.8,89.9 36.9,90.6 C38.5,90.9 40.2,90.6 41.6,89.8 L48.8,76.5 C51.9,77.4 55.2,77.8 58.4,77.8 C66.3,77.8 74.1,75.0 80.1,69.8 C86.1,64.6 89.8,57.2 90.6,49.3 C94.8,49.9 99.1,48.9 102.6,46.3 C107.2,42.8 109.6,36.8 108.6,31.1 C107.5,25.4 103.2,20.9 97.5,19.7 C98.4,15.4 97.6,10.9 95.4,7.0 C91.0,-0.8 81.3,-2.3 75.8,3.9 C77.9,6.9 78.8,10.6 78.4,14.3 L78.6,18.2 Z M62.3,28.4 C63.4,30.8 64.0,33.5 63.8,36.2 C61.3,35.3 58.7,35.5 56.3,36.7 C54.3,37.6 52.7,39.3 51.8,41.2 C50.8,43.3 50.6,45.7 51.2,47.9 C48.8,46.3 47.3,43.6 46.8,40.6 C46.2,37.3 47.1,33.9 49.2,31.3 C51.3,28.8 54.4,27.1 57.7,26.8 C59.4,26.7 61.1,27.2 62.3,28.4 Z" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <span className={`font-black tracking-wider text-white font-sans uppercase leading-none ${currentSize.text}`}>
            LLOYDS BANK
          </span>
          <span className="text-[9px] text-emerald-400 font-mono tracking-widest font-semibold uppercase mt-0.5">
            Banking Group
          </span>
        </div>
      )}
    </div>
  );
};
