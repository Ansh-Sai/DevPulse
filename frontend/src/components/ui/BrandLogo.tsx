import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  to = '/',
  size = 'md',
  showTagline = false,
}) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} rounded-lg bg-gradient-to-br from-[#C77B52]/25 to-[#D9A66F]/10 border border-[#C77B52]/40 flex items-center justify-center shadow-sm group-hover:border-[#E09A70]/70 transition-colors`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-4/6 h-4/6 text-[#E09A70]"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 12h4l2.5-6 4 12 3-7.5L18 12h4" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-semibold tracking-tight text-slate-900 dark:text-slate-100`}>
          Dev<span className="text-[#C77B52] dark:text-[#E09A70]">Pulse</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
            Monitor · Detect · Resolve
          </span>
        )}
      </div>
    </Link>
  );
};
