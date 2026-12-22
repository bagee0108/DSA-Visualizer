/**
 * Home: the hero, then the learning path. The path is the page's bold
 * element; everything around it stays quiet.
 */

import { useState, type ReactNode } from 'react';

import { ClearProgress } from '../components/ClearProgress';
import { HeroStage } from '../components/HeroStage';
import { ProgressStars } from '../components/level';
import { Marquee } from '../components/Marquee';
import { Route } from '../components/Route';
import { SiteFooter } from '../components/SiteFooter';
import { ButtonLink } from '../components/ui';
import { firstOpenLevel, isOpen, LEVELS } from '../core/levels';
import { usePageMeta } from '../hooks/usePageMeta';
import { MAX_STARS, starsFor, useProgress } from '../progress/progress';

function Hero(): ReactNode {
  const start = firstOpenLevel();

  return (
    <header className="mx-auto grid max-w-6xl items-center gap-x-10 gap-y-8 px-6 pt-8 pb-10 lg:grid-cols-[minmax(0,1fr)_44rem]">
      <div className="min-w-0">
        <p className="mb-4 font-mono text-meta text-fg-mute">
          <span className="text-accent-ink">$</span> play avl --insert 30,10,20
        </p>
        <h1 className="mb-4 max-w-[19ch] font-display text-display font-bold text-balance text-fg">
          Watch the algorithm think.
        </h1>
        <p className="mb-7 max-w-[44ch] text-title leading-relaxed text-fg-dim">
          Every comparison, swap and rotation, one frame at a time. Step it, scrub it, count it.
        </p>
        <div className="flex flex-wrap gap-2.5">
          {start !== undefined && (
            <ButtonLink to={`/visualize/${start.id}`} variant="primary" size="lg">
              Start the path
            </ButtonLink>
          )}
          <ButtonLink to="/browse" variant="secondary" size="lg">
            Browse all
          </ButtonLink>
        </div>
      </div>
      <HeroStage />
    </header>
  );
}

/** Whether any level is still marked soon; the legend and the intro only mention soon when one is. Asked at render, after registration. */
function anySoon(): boolean {
  return LEVELS.some((level) => !isOpen(level));
}

function Legend(): ReactNode {
  const node = 'inline-block h-3 w-3 rounded-full border-2';
  const started = Object.keys(useProgress()).length > 0;
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-micro text-fg-mute" aria-label="Legend">
      <li className="flex items-center gap-1.5">
        <span className={`${node} border-accent bg-accent`} aria-hidden="true" />
        start here
      </li>
      <li className="flex items-center gap-1.5">
        <span className={`${node} border-accent`} aria-hidden="true" />
        open
      </li>
      {anySoon() && (
        <li className="flex items-center gap-1.5">
          <span className={`${node} border-dashed border-edge`} aria-hidden="true" />
          soon
        </li>
      )}
      {started && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex">
            <ProgressStars right={4} />
          </span>
          your best quiz: 3, 4 or 5 right
        </li>
      )}
    </ul>
  );
}

/** Under the path, once a quiz was finished: how far, and the way to start over. */
function PathProgress(): ReactNode {
  const progress = useProgress();
  const results = Object.values(progress);
  const [shown, setShown] = useState(results.length > 0);
  // Stays after clearing, so the page can say that it is done.
  if (results.length > 0 && !shown) setShown(true);
  if (!shown) return null;
  const stars = results.reduce((sum, right) => sum + starsFor(right), 0);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-meta text-fg-dim">
      {results.length > 0 && (
        <span className="tabular-nums">
          {stars} of {LEVELS.length * MAX_STARS} stars
        </span>
      )}
      <ClearProgress />
    </div>
  );
}

export function HomePage(): ReactNode {
  usePageMeta('Treewidth: learn data structures and algorithms by watching them run');

  return (
    <div className="h-full overflow-y-auto">
      <Hero />
      <Marquee />

      <section className="mx-auto max-w-6xl px-6 pt-8 pb-16" aria-labelledby="path-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h2 id="path-title" className="mb-1 font-display text-section font-bold text-fg">
              The path
            </h2>
            <p className="max-w-[60ch] text-ui text-fg-dim">
              {LEVELS.length} levels in four tracks, easiest first.{anySoon() ? ' Levels marked soon are still being built.' : ''}
            </p>
          </div>
          <Legend />
        </div>
        <Route />
        <PathProgress />
      </section>
      <SiteFooter />
    </div>
  );
}
