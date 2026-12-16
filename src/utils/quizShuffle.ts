import type { QuestionItem } from '../types/game';

/**
 * Fisher-Yates shuffle returning a new array without mutating the source.
 */
export function fisherYatesShuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffle the 4 answer choices of a QuestionItem and update correctIndex
 * so it still points to the exact same correct answer text.
 * Does not mutate the original question.
 */
export function shuffleQuestionOptions<T extends QuestionItem>(
  question: T,
  rng: () => number = Math.random
): T {
  const tagged = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));

  const shuffled = fisherYatesShuffle(tagged, rng);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: shuffled.map((item) => item.text) as [string, string, string, string],
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

/**
 * Shuffle answer choices for every question in a list.
 */
export function shuffleQuestionListOptions<T extends QuestionItem>(
  questions: readonly T[],
  rng: () => number = Math.random
): T[] {
  return questions.map((q) => shuffleQuestionOptions(q, rng));
}
