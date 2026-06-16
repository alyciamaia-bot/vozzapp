import React from 'react';
import { cn } from '../../lib/utils';
import { CATEGORY_ICONS } from '../../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'category' | 'count';
  className?: string;
  onClick?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className, onClick }) => {
  const base = 'inline-flex items-center gap-1 rounded-full text-xs font-semibold px-2.5 py-1 transition-colors';

  const variants = {
    default: 'bg-[#25D366]/15 text-[#075E54] dark:bg-[#25D366]/20 dark:text-[#25D366]',
    category: 'bg-[#ECE5DD] dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-[#25D366]/15',
    count: 'bg-red-500 text-white text-[10px] px-1.5 py-0.5 min-w-[18px] justify-center',
  };

  return (
    <span
      className={cn(base, variants[variant], onClick && 'cursor-pointer', className)}
      onClick={onClick}
    >
      {variant === 'category' && children ? (
        <>
          <span>{CATEGORY_ICONS[children as string] || '🎵'}</span>
          {children}
        </>
      ) : (
        children
      )}
    </span>
  );
};
