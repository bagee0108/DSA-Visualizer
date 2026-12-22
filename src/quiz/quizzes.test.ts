/** Every level's quiz: five sound questions, each with exactly one right option. */

import { beforeAll, describe, expect, it } from 'vitest';

import '../algorithms';
import { isOpen, LEVELS } from '../core/levels';
import { makeRng } from '../core/random';
import { hasQuiz, loadQuiz, QUIZ_LEVELS } from './load';
import { askQuiz, OPTIONS_PER_QUESTION, QUESTIONS_PER_QUIZ, sameOption, type AskedQuestion, type QuizSpec } from './quiz';

const LONGEST_RUN = 3000;

describe('quizzes', () => {
  it('belong to levels', () => {
    const levels = LEVELS.filter(isOpen).map((level) => level.id);
    expect(QUIZ_LEVELS.filter((id) => !levels.includes(id))).toEqual([]);
  });

  it('exist for every open level, so that every star on the path can be earned', () => {
    const levels = LEVELS.filter(isOpen).map((level) => level.id);
    expect(levels.filter((id) => !hasQuiz(id))).toEqual([]);
  });
});

describe.each(QUIZ_LEVELS)('the %s quiz', (levelId) => {
  let spec: QuizSpec;
  let asked: readonly AskedQuestion[];
  beforeAll(async () => {
    spec = await loadQuiz(levelId);
    asked = askQuiz(spec, levelId, makeRng(1));
  });

  it('mixes questions about a run with questions about the idea', () => {
    expect(spec).toHaveLength(QUESTIONS_PER_QUIZ);
    expect(new Set(spec.map((question) => question.id)).size).toBe(QUESTIONS_PER_QUIZ);
    expect(spec.filter((question) => question.kind === 'frame').length).toBeGreaterThanOrEqual(2);
    expect(spec.filter((question) => question.kind === 'concept').length).toBeGreaterThanOrEqual(2);
  });

  it('has exactly one right option in every question, wherever the shuffle puts it', () => {
    for (const seed of [1, 2, 3]) {
      askQuiz(spec, levelId, makeRng(seed)).forEach((question, index) => {
        const written = spec[index];
        const answer = question.options[question.correct];
        expect(question.options, question.id).toHaveLength(OPTIONS_PER_QUESTION);
        // The answer worked out again, from a run built again, matches one option and no other.
        const again = askQuiz(spec, levelId, makeRng(seed + 100))[index];
        const truth = written?.kind === 'concept' ? written.answer : again?.options[again.correct];
        expect(question.options.filter((option) => sameOption(option, truth ?? '')), question.id).toEqual([answer]);
        question.options.forEach((option, at) => {
          expect(question.options.findIndex((other) => sameOption(other, option)), `${question.id}: "${option}" is there twice`).toBe(at);
        });
      });
    }
  });

  it('reads as finished text', () => {
    for (const question of asked) {
      expect(question.prompt, question.id).toMatch(/\?$/);
      expect(question.explain.length, question.id).toBeGreaterThan(20);
      for (const text of [question.prompt, question.explain, ...question.options]) {
        expect(text, question.id).not.toMatch(/undefined|NaN|null|\[object|\s{2}|\u2014/);
        expect(text.trim(), question.id).toBe(text);
        expect(text, question.id).not.toBe('');
      }
    }
  });

  it('asks about a frame with something after it, in a run short enough to build at once', () => {
    asked.forEach((question) => {
      if (question.kind === 'concept') {
        expect(question.view, question.id).toBeNull();
        return;
      }
      expect(question.view?.index, question.id).toBeLessThan((question.view?.frames.length ?? 0) - 1);
      expect(question.view?.frames.length, question.id).toBeLessThanOrEqual(LONGEST_RUN);
    });
  });
});
