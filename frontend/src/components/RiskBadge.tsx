import React from 'react';
import type { Language, RiskLevel } from '../types';

const LEVEL_STYLES: Record<RiskLevel, string> = {
  low: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
  moderate: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700',
  high: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700',
  critical: 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700',
};

const DOT_STYLES: Record<RiskLevel, string> = {
  low: 'bg-emerald-600',
  moderate: 'bg-amber-500',
  high: 'bg-orange-500',
  critical: 'bg-red-600',
};

const LABELS: Record<RiskLevel, { en: string; hi: string }> = {
  low: { en: 'Low', hi: 'कम' },
  moderate: { en: 'Moderate', hi: 'मध्यम' },
  high: { en: 'High', hi: 'अधिक' },
  critical: { en: 'Critical', hi: 'गंभीर' },
};

export const RiskBadge: React.FC<{ level: RiskLevel; language: Language; className?: string }> = ({
  level,
  language,
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${LEVEL_STYLES[level]} ${className}`}
  >
    <span className={`w-2 h-2 rounded-full ${DOT_STYLES[level]}`} aria-hidden="true" />
    {LABELS[level][language]}
  </span>
);
