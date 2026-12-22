/** The source panel, line-synced to the frame. */

import { useEffect, useRef, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '../hooks/useMotion';
import { LANGUAGES, type Language } from '../listings/listing';
import { followScrollTop } from './codeFollow';
import { tokenize, type TokenKind } from './codeTokens';
import { FOCUS_RING, PanelHeader } from './ui';

/** Row height in px. The sliding highlight is positioned off it, so the row
 *  and this constant have to agree; `text-micro` carries a 16px line box. */
const LINE_H = 16;

/**
 * Syntax emphasis is monochrome on purpose: the code panel sits beside the
 * canvas, and saturated tokens would compete with the highlight roles. Weight
 * marks keywords, dimming marks comments.
 */
const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: '',
  comment: 'italic text-fg-mute',
  keyword: 'font-medium text-fg',
  type: '',
  number: '',
};

export interface CodePanelProps {
  readonly lines: readonly string[];
  readonly activeLine: number;
  /** The language `lines` are in, which decides what counts as a comment or a keyword. */
  readonly language: Language;
  /** The language the reader chose; differs from `language` when this level has no code in it. */
  readonly chosen: Language;
  readonly onChoose: (language: Language) => void;
  /** Said under the header, and to screen readers: why the code is not in the chosen language. */
  readonly note: string | null;
}

export function CodePanel({ lines, activeLine, language, chosen, onChoose, note }: CodePanelProps): ReactNode {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const userScrolledAt = useRef<number | null>(null);
  const reduced = usePrefersReducedMotion();

  // A scroll the reader started wins for a while; following the active line
  // must never yank the panel out from under them.
  const markUserScroll = (): void => {
    userScrolledAt.current = performance.now();
  };

  useEffect(() => {
    const box = scrollRef.current;
    if (box === null) return;
    const target = followScrollTop({
      activeLine,
      lineHeight: LINE_H,
      viewTop: box.scrollTop,
      viewHeight: box.clientHeight,
      now: performance.now(),
      readerScrolledAt: userScrolledAt.current,
    });
    if (target === null) return;
    box.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  }, [activeLine, lines, reduced]);

  return (
    <section className="flex min-h-0 flex-col">
      <PanelHeader title="source">
        <span className="flex items-center gap-2">
          <span className="font-mono text-micro tabular-nums text-fg-mute">{activeLine > 0 ? `line ${activeLine}` : 'idle'}</span>
          <select
            aria-label="Code language"
            value={chosen}
            onChange={(event) => onChoose(LANGUAGES.find((entry) => entry.id === event.target.value)?.id ?? 'js')}
            className={`h-6 rounded-sm border border-edge bg-ground px-1 font-mono text-micro text-fg transition-colors hover:border-fg-mute ${FOCUS_RING}`}
          >
            {LANGUAGES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </span>
      </PanelHeader>
      <p role="status" className={note === null ? 'sr-only' : 'border-b border-line px-3 py-1 text-micro text-fg-dim'}>
        {note}
      </p>

      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label="Source code"
        className={`min-h-0 flex-1 overflow-auto ${FOCUS_RING}`}
        onWheel={markUserScroll}
        onTouchStart={markUserScroll}
        onPointerDown={markUserScroll}
      >
        <div className="relative">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 border-l-2 border-focus bg-raised"
            style={{
              height: `${LINE_H}px`,
              transform: `translateY(${Math.max(0, activeLine - 1) * LINE_H}px)`,
              opacity: activeLine > 0 ? 1 : 0,
              transition: 'transform var(--duration-base) var(--ease-slide), opacity var(--duration-fast) var(--ease-ui)',
            }}
          />
          {lines.map((line, position) => {
            const lineNumber = position + 1;
            const isActive = lineNumber === activeLine;
            return (
              <div
                key={lineNumber}
                className="relative flex items-start gap-2 border-l-2 border-transparent px-2 font-mono text-micro"
                style={{ height: `${LINE_H}px` }}
              >
                <span
                  className={`w-6 shrink-0 select-none text-right tabular-nums transition-colors ${
                    isActive ? 'text-accent-ink' : 'text-fg-mute'
                  }`}
                >
                  {lineNumber}
                </span>
                <code className={`whitespace-pre transition-colors ${isActive ? 'text-fg' : 'text-fg-dim'}`}>
                  {line.length === 0
                    ? ' '
                    : tokenize(line, language).map((token, tokenIndex) => (
                        <span key={tokenIndex} className={TOKEN_CLASS[token.kind]}>
                          {token.text}
                        </span>
                      ))}
                </code>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
