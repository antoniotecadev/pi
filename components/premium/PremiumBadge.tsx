'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { isPremiumActive } from '@/lib/premium';

interface PremiumBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function PremiumBadge({
  size = 'sm',
  showIcon = true,
}: PremiumBadgeProps) {
  const premium = isPremiumActive();

  if (!premium) return null;

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 gap-0.5',
    md: 'text-xs px-2 py-1 gap-1',
    lg: 'text-sm px-3 py-1.5 gap-1.5',
  };

  const iconSizes = {
    sm: 10,
    md: 12,
    lg: 14,
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-700 bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 shadow-sm ${sizeClasses[size]}`}
    >
      {showIcon && <Sparkles size={iconSizes[size]} />}
      Premium
    </span>
  );
}
