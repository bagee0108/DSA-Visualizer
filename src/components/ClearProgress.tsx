/** Clears every quiz result, after asking once. Says so when there is nothing to clear. */

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { clearProgress, useProgress } from '../progress/progress';
import { Button, buttonClass } from './ui';

const SMALL = buttonClass('secondary', 'sm');

export function ClearProgress(): ReactNode {
  const saved = Object.keys(useProgress()).length;
  const [asking, setAsking] = useState(false);
  const [moved, setMoved] = useState(false);
  const keep = useRef<HTMLButtonElement | null>(null);
  const clear = useRef<HTMLButtonElement | null>(null);
  const text = useRef<HTMLSpanElement | null>(null);

  // The button that was pressed goes away; the focus follows to what replaced it.
  useEffect(() => {
    if (!moved) return;
    (asking ? keep.current : saved > 0 ? clear.current : text.current)?.focus();
  }, [moved, asking, saved]);

  const ask = (next: boolean): void => {
    setMoved(true);
    setAsking(next);
  };

  const clearAll = (): void => {
    clearProgress();
    ask(false);
  };

  if (saved === 0) {
    return (
      <span ref={text} tabIndex={-1} role="status" className="text-meta text-fg-mute outline-none">
        {moved ? 'Progress cleared.' : 'No quiz results saved.'}
      </span>
    );
  }
  const what = `${saved} quiz result${saved === 1 ? '' : 's'}`;
  return asking ? (
    <span role="group" aria-label={`Clear ${what}?`} className="inline-flex flex-wrap items-center gap-2 text-meta text-fg">
      Clear {what}? This cannot be undone.
      <Button size="sm" onClick={clearAll}>
        Clear
      </Button>
      <button ref={keep} type="button" className={SMALL} onClick={() => ask(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button ref={clear} type="button" className={SMALL} onClick={() => ask(true)}>
      Clear progress
    </button>
  );
}
