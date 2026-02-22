import { reduceRegularAnswer } from "@/features/round/model/machines/regularQuestionMachine";
import type { RoundQuestion } from "@/types/game";

const question: RoundQuestion = {
  id: 11,
  topicId: 1,
  points: 100,
  question: "Q",
  answer: "Единорог",
  type: "regular",
};

describe("round regular integration", () => {
  it("начисляет очки и передает выбор при правильном ответе", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p2",
      playerId: "p2",
      answerValue: "единорог",
      currentQuestion: question,
      players: [
        { id: "p1", name: "Аня", score: 0 },
        { id: "p2", name: "Боб", score: 200 },
      ],
      failedResponderIds: [],
      chooserPlayerId: "p1",
      defaultChooserPlayerId: "p1",
    });

    expect(result.type).toBe("correct");
    if (result.type !== "correct") return;
    expect(result.chooserPlayerId).toBe("p2");
    expect(result.players.find((p) => p.id === "p2")?.score).toBe(300);
  });

  it("при неверном ответе и отсутствии попыток закрывает вопрос", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p1",
      playerId: "p1",
      answerValue: "ошибка",
      currentQuestion: question,
      players: [{ id: "p1", name: "Аня", score: 200 }],
      failedResponderIds: [],
      chooserPlayerId: null,
      defaultChooserPlayerId: "p1",
    });

    expect(result.type).toBe("incorrect_close");
    if (result.type !== "incorrect_close") return;
    expect(result.chooserPlayerId).toBe("p1");
    expect(result.players[0]?.score).toBe(100);
  });
});
