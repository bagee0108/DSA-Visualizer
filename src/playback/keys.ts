/**
 * Which keys a focused control keeps for itself, shared by every page with
 * playback shortcuts. Read structurally, so the rules are testable without a DOM.
 */

/** A field the reader types or picks in: it keeps all of its keys. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/** Controls that Space presses, toggles or opens. A link is not one: Space does nothing on it. */
export const SPACE_CONTROLS =
  'button, summary, input, select, textarea, [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="option"], [role^="menuitem"]';

/** Whether Space belongs to the focused control (or one around the target) rather than to play / pause. */
export function usesSpace(target: EventTarget | null): boolean {
  const element = target as { closest?: (selector: string) => unknown } | null;
  return typeof element?.closest === 'function' && element.closest(SPACE_CONTROLS) !== null;
}
