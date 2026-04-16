/**
 * TierBadge
 *
 * Displays which AI tier served the last response.
 * ⚡ cache  = green  (Tier 0 — Redis, $0 cost)
 * 🤖 haiku  = blue   (Tier 1 — Claude 3.5 Haiku)
 * 🧠 smart  = purple (Tier 2 — GPT-4o-mini)
 */

import React from 'react';
import { AITier, TIER_LABELS, TIER_COLORS, TIER_ICONS } from '../../types/ai';

interface TierBadgeProps {
  tier: AITier | null;
  fromCache?: boolean;
  className?: string;
}

const TierBadge: React.FC<TierBadgeProps> = ({ tier, fromCache, className = '' }) => {
  if (tier === null) return null;

  const effectiveTier = fromCache ? AITier.CACHE : tier;
  const label = TIER_LABELS[effectiveTier];
  const color = TIER_COLORS[effectiveTier];
  const icon = TIER_ICONS[effectiveTier];

  const tooltips: Record<AITier, string> = {
    [AITier.CACHE]: 'Served instantly from cache — no AI cost',
    [AITier.HAIKU]: 'Claude 3.5 Haiku — fast, affordable',
    [AITier.SMART]: 'GPT-4o-mini — smart routing for complex queries',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color} ${className}`}
      title={tooltips[effectiveTier]}
    >
      <span aria-hidden="true">{icon}</span>
      {label}
    </span>
  );
};

export default TierBadge;
