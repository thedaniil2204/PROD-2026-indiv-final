import {
  normalizeAnswer,
  isAnswerCorrect,
  getPrimaryAnswer,
  levenshteinDistance,
} from "@/lib/game/answerCheck";

describe("normalizeAnswer", () => {
  it("приводит к нижнему регистру и убирает пробелы по краям", () => {
    expect(normalizeAnswer("  Ра  ")).toBe("ра");
    expect(normalizeAnswer("Пи")).toBe("пи");
  });

  it("заменяет ё на е", () => {
    expect(normalizeAnswer("ёжик")).toBe("ежик");
    expect(normalizeAnswer("Ещё")).toBe("еще");
  });

  it("схлопывает повторяющиеся пробелы", () => {
    expect(normalizeAnswer("два   слова")).toBe("два слова");
  });

  it("убирает пунктуацию по краям", () => {
    expect(normalizeAnswer("Ра!")).toBe("ра");
    expect(normalizeAnswer("...Пи...")).toBe("пи");
  });
});

describe("levenshteinDistance", () => {
  it("возвращает 0 для одинаковых строк", () => {
    expect(levenshteinDistance("ра", "ра")).toBe(0);
  });

  it("возвращает 1 для одной замены", () => {
    expect(levenshteinDistance("ра", "ро")).toBe(1);
  });

  it("возвращает 1 для лишнего символа", () => {
    expect(levenshteinDistance("пи", "пик")).toBe(1);
  });
});

describe("isAnswerCorrect", () => {
  it("засчитывает точное совпадение после нормализации", () => {
    expect(isAnswerCorrect("Ра", "ра")).toBe(true);
    expect(isAnswerCorrect("  Пи  ", "Пи")).toBe(true);
  });

  it("засчитывает совпадение с ё/е", () => {
    expect(isAnswerCorrect("ежик", "ёжик")).toBe(true);
  });

  it("не засчитывает короткий ответ с опечаткой (эталон длины 2, fuzzy не применяется)", () => {
    expect(isAnswerCorrect("Ро", "Ра")).toBe(false);
    expect(isAnswerCorrect("пик", "пи")).toBe(false);
  });

  it("засчитывает одну опечатку в ответе длины 3+", () => {
    expect(isAnswerCorrect("анубус", "Анубис")).toBe(true);
    expect(isAnswerCorrect("анубис", "Анубис")).toBe(true);
  });

  it("засчитывает одну опечатку в длинном ответе", () => {
    expect(isAnswerCorrect("Леонардо да Винчи", "Леонардо да Винч")).toBe(true);
  });

  it("засчитывает две опечатки в длинном ответе", () => {
    expect(isAnswerCorrect("Леонардо да Винчи", "Леонардо да Винчии")).toBe(true);
  });

  it("не засчитывает другое слово", () => {
    expect(isAnswerCorrect("Марс", "Сатурн")).toBe(false);
    expect(isAnswerCorrect("Пик", "Пи")).toBe(false);
  });

  it("не засчитывает слишком много отличий", () => {
    expect(isAnswerCorrect("JavaScript", "Java")).toBe(false);
  });

  it("засчитывает любой из нескольких допустимых вариантов", () => {
    expect(isAnswerCorrect("Винсент Ван Гог", ["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe(true);
    expect(isAnswerCorrect("Ван Гог", ["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe(true);
    expect(isAnswerCorrect("Вангог", ["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe(true);
    expect(isAnswerCorrect("ван гог", ["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe(true);
    expect(isAnswerCorrect("другой художник", ["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe(false);
  });
});

describe("getPrimaryAnswer", () => {
  it("возвращает единственную строку как есть", () => {
    expect(getPrimaryAnswer("Ра")).toBe("Ра");
  });

  it("возвращает первый элемент массива вариантов", () => {
    expect(getPrimaryAnswer(["Винсент Ван Гог", "Ван Гог", "Вангог"])).toBe("Винсент Ван Гог");
  });
});
