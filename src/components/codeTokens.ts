/** Splits a source line into comment, keyword, type and number tokens, for the code panel's monochrome emphasis. */

import type { Language } from '../listings/listing';

/** Comment, keyword, type, number, in that order; the panel gives each a class. */
export type TokenKind = 'plain' | 'comment' | 'keyword' | 'type' | 'number';

export interface Token {
  readonly text: string;
  readonly kind: TokenKind;
}

const KINDS: readonly TokenKind[] = ['comment', 'keyword', 'type', 'number'];
const words = (list: string): string => `\\b(?:${list.trim().split(/\s+/).join('|')})\\b`;
const NUMBER = '\\b\\d+(?:\\.\\d+)?\\b';

const grammar = (comment: string, keywords: string, types: string): RegExp =>
  new RegExp(`(${comment}.*$)|(${words(keywords)})|(${words(types)})|(${NUMBER})`, 'g');

const GRAMMAR: Record<Language, RegExp> = {
  js: grammar('\\/\\/', 'function const let var return if else for while do switch case break continue new of in typeof', 'number string boolean void null undefined true false'),
  java: grammar(
    '\\/\\/',
    'static final class record return if else for while do switch case break continue new instanceof this private public',
    'int long double boolean char void String var null true false',
  ),
  python: grammar('#', 'def class return if elif else for while break continue in not and or is lambda nonlocal global pass yield import from', 'int float str bool list dict set tuple None True False self'),
  cpp: grammar(
    '\\/\\/',
    'struct class return if else for while do switch case break continue new const constexpr static static_cast using auto template typename',
    'int long double bool char void size_t nullptr true false',
  ),
};

export function tokenize(line: string, language: Language): readonly Token[] {
  const pattern = GRAMMAR[language];
  const tokens: Token[] = [];
  let cursor = 0;
  for (const match of line.matchAll(pattern)) {
    if (match.index > cursor) tokens.push({ text: line.slice(cursor, match.index), kind: 'plain' });
    const group = [1, 2, 3, 4].find((at) => match[at] !== undefined) ?? 0;
    tokens.push({ text: match[0], kind: KINDS[group - 1] ?? 'plain' });
    cursor = match.index + match[0].length;
  }
  if (cursor < line.length) tokens.push({ text: line.slice(cursor), kind: 'plain' });
  return tokens;
}
