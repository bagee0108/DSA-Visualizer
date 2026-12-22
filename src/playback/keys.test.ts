import { describe, expect, it } from 'vitest';

import { SPACE_CONTROLS, usesSpace } from './keys';

/** An element whose nearest match for any selector is decided by its own tag, role and parents. */
function element(tag: string, role: string | null = null, parent: EventTarget | null = null): EventTarget {
  const matches = (selector: string): boolean =>
    selector.split(',').some((part) => {
      const attribute = /^\[role(\^?)="(\w+)"\]$/.exec(part.trim());
      if (attribute === null) return part.trim() === tag;
      return role !== null && (attribute[1] === '^' ? role.startsWith(attribute[2] ?? '') : role === attribute[2]);
    });
  const self = {
    closest(selector: string): unknown {
      if (matches(selector)) return self;
      return (parent as { closest?: (s: string) => unknown } | null)?.closest?.(selector) ?? null;
    },
  };
  return self as unknown as EventTarget;
}

describe('usesSpace', () => {
  it('leaves Space to a button, and to the button around an icon inside it', () => {
    const button = element('button');
    expect(usesSpace(button)).toBe(true);
    expect(usesSpace(element('path', null, element('svg', null, button)))).toBe(true);
  });

  it('leaves Space to the other controls it works', () => {
    for (const tag of ['summary', 'input', 'select', 'textarea']) expect(usesSpace(element(tag)), tag).toBe(true);
    for (const role of ['button', 'checkbox', 'radio', 'switch', 'tab', 'option', 'menuitem', 'menuitemradio']) expect(usesSpace(element('div', role)), role).toBe(true);
  });

  it('keeps Space as play / pause everywhere else: the page, a link, the code panel, a splitter', () => {
    expect(usesSpace(null)).toBe(false);
    expect(usesSpace({} as EventTarget)).toBe(false);
    expect(usesSpace(element('body'))).toBe(false);
    expect(usesSpace(element('a'))).toBe(false);
    expect(usesSpace(element('div', 'region'))).toBe(false);
    expect(usesSpace(element('div', 'separator'))).toBe(false);
    expect(SPACE_CONTROLS).not.toMatch(/(^|, )a(,|$)/);
  });
});
