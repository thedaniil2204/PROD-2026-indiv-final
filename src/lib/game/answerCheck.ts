/**
 * Нормализация ответа для сравнения: регистр, пробелы, ё/е, пунктуация.
 */
export function normalizeAnswer(value: string): string {
  let s = value.trim().toLowerCase();
  s = s.replace(/ё/g, "е");
  s = s.replace(/\s+/g, " ");
  s = s.replace(/^[.,!?;:\-–—\s]+|[.,!?;:\-–—\s]+$/g, "");
  return s.trim();
}

/**
 * Расстояние Левенштейна между двумя строками.
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr: number[] = [];

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

const MAX_EDIT_DISTANCE_SHORT = 1;
const MAX_EDIT_DISTANCE_LONG = 2;
const SHORT_ANSWER_LENGTH = 6;
const MIN_LENGTH_FOR_FUZZY = 3;

function isAnswerCorrectSingle(userAnswer: string, correctAnswer: string): boolean {
  const u = normalizeAnswer(userAnswer);
  const c = normalizeAnswer(correctAnswer);
  if (u === c) return true;
  if (c.length < MIN_LENGTH_FOR_FUZZY) return false;

  const maxDistance =
    c.length <= SHORT_ANSWER_LENGTH ? MAX_EDIT_DISTANCE_SHORT : MAX_EDIT_DISTANCE_LONG;
  const distance = levenshteinDistance(u, c);
  return distance <= maxDistance;
}

/**
 * Проверка ответа с допуском опечаток и нескольких допустимых вариантов (например, «Ван Гог» и «Винсент Ван Гог»).
 * correctAnswer может быть одной строкой или массивом вариантов.
 */
export function isAnswerCorrect(userAnswer: string, correctAnswer: string | string[]): boolean {
  const variants = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
  return variants.some((variant) => isAnswerCorrectSingle(userAnswer, variant));
}

/** Основной ответ для отображения (первый вариант из списка или единственная строка). */
export function getPrimaryAnswer(answer: string | string[]): string {
  return Array.isArray(answer) ? answer[0] ?? "" : answer;
}
