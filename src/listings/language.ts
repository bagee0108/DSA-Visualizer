/** The reader's choice of code language, kept in this browser. */

import { LANGUAGES, type Language } from './listing';

export const LANGUAGE_KEY = 'treewidth.language.v1';

export function languageFrom(saved: string | null): Language {
  return LANGUAGES.find((entry) => entry.id === saved)?.id ?? 'js';
}

export function readLanguage(): Language {
  try {
    return languageFrom(localStorage.getItem(LANGUAGE_KEY));
  } catch {
    return 'js';
  }
}

/** Saves the choice; the default removes the key. Storage that is full or refused only means it is not remembered. */
export function saveLanguage(language: Language): void {
  try {
    if (language === 'js') localStorage.removeItem(LANGUAGE_KEY);
    else localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // Not remembered; the choice still holds on this page.
  }
}
