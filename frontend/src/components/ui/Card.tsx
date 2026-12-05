import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  return (
    <div
      className={`bg-white dark:bg-[#282019] border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-card ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
