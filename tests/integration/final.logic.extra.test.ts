import { normalizeAnswer } from "@/lib/game/answerCheck";
import {
  applyFinalAnswer,
  mergeFinalScores,
  parseStakeInput,
  toFinalParticipants,
} from "@/features/final/model/finalModelHelpers";

describe("final logic extra integration", () => {
  it("parseStakeInput: отклоняет нечисловое значение", () => {
    expect(parseStakeInput("abc", 500)).toBeNull();
  });

  it("parseStakeInput: отклоняет дробные ставки", () => {
    expect(parseStakeInput("10.5", 500)).toBeNull();
  });

  it("parseStakeInput: отклоняет значения вне диапазона", () => {
    expect(parseStakeInput("0", 500)).toBeNull();
    expect(parseStakeInput("501", 500)).toBeNull();
  });

  it("normalizeAnswer приводит ответ к единому виду", () => {
    expect(normalizeAnswer("  СаТурН  ")).toBe("сатурн");
  });

  it("applyFinalAnswer: корректный ответ повышает счет на ставку", () => {
    const [participant] = toFinalParticipants([{ id: "p1", name: "Аня", score: 300 }]);
    const result = applyFinalAnswer({ ...participant, stake: 200 }, "  сатурн ", "Сатурн");
    expect(result.isCorrect).toBe(true);
    expect(result.finalScore).toBe(500);
    expect(result.answer).toBe("сатурн");
  });

  it("applyFinalAnswer: пустая ставка трактуется как 0", () => {
    const [participant] = toFinalParticipants([{ id: "p1", name: "Аня", score: 300 }]);
    const result = applyFinalAnswer(participant, "Марс", "Сатурн");
    expect(result.finalScore).toBe(300);
  });

  it("mergeFinalScores: обновляет только участников финала", () => {
    const merged = mergeFinalScores(
      [
        { id: "p1", name: "Аня", score: 300 },
        { id: "p2", name: "Боб", score: 500 },
      ],
      [{ id: "p1", name: "Аня", score: 300, stake: 100, answer: "x", isCorrect: false, finalScore: 200 }]
    );
    expect(merged).toEqual([
      { id: "p1", name: "Аня", score: 200 },
      { id: "p2", name: "Боб", score: 500 },
    ]);
  });

  it("toFinalParticipants: инициализирует поля финала", () => {
    const [participant] = toFinalParticipants([{ id: "p1", name: "Аня", score: 300 }]);
    expect(participant).toMatchObject({
      id: "p1",
      stake: null,
      answer: null,
      isCorrect: null,
      finalScore: 300,
    });
  });
});
