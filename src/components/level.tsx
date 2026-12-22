/**
 * The marks a level carries wherever it appears: its difficulty, and the stars
 * its quiz earned. Stars are drawn only once a quiz was finished, so a level
 * nobody tried carries no empty marks.
 */

import type { ReactNode } from 'react';

import { TIER_LABEL, type Tier } from '../core/levels';
import { MAX_STARS, starsFor } from '../progress/progress';

/** The logo's three rising bars; how many are filled is the difficulty. */
export function TierGlyph({ tier, className }: { tier: Tier; className?: string }): ReactNode {
  return (
    <svg viewBox="0 0 11 10" className={`h-2.5 w-[11px] shrink-0 ${className ?? ''}`} aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <rect
          key={bar}
          x={bar * 4}
          y={10 - (bar + 1) * 3 - 1}
          width="3"
          height={(bar + 1) * 3 + 1}
          rx="0.75"
          className={bar < tier ? 'fill-fg-dim' : 'fill-edge'}
        />
      ))}
    </svg>
  );
}

export function TierLabel({ tier, className }: { tier: Tier; className?: string }): ReactNode {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className ?? ''}`}>
      <TierGlyph tier={tier} />
      {TIER_LABEL[tier]}
    </span>
  );
}

const STAR = 'M6 1.2l1.4 3 3.2.3-2.4 2.2.7 3.2L6 8.3 3.1 9.9l.7-3.2L1.4 4.5l3.2-.3z';

/** What the stars say in words: "2 of 3 stars". */
export function starsText(right: number): string {
  return `${starsFor(right)} of ${MAX_STARS} stars`;
}

/** The stars a number of right answers earns: filled for earned, outlined for the rest. */
export function ProgressStars({ right, size = 'sm', className }: { right: number; size?: 'sm' | 'lg'; className?: string }): ReactNode {
  const earned = starsFor(right);
  return (
    <span className={`inline-flex gap-px ${className ?? ''}`} role="img" aria-label={starsText(right)}>
      {Array.from({ length: MAX_STARS }, (_, star) => (
        <svg key={star} viewBox="0 0 12 12" className={`${size === 'lg' ? 'h-6 w-6' : 'h-3 w-3'} ${star < earned ? 'text-fg' : 'text-fg-mute'}`} aria-hidden="true">
          <path d={STAR} fill={star < earned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}
