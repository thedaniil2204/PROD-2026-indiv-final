import { QUESTION_TIME_SECONDS } from "@/features/round/model/roundStateMachine";
import { reduceRegularAnswer } from "@/features/round/model/machines/regularQuestionMachine";
import type { RoundQuestion } from "@/types/game";

const question: RoundQuestion = {
  id: 1,
  topicId: 1,
  points: 200,
  question: "Q",
  answer: "Сатурн",
  type: "regular",
};

describe("round regular extra integration", () => {
  it("игнорирует ответ вне фазы answering", () => {
    const result = reduceRegularAnswer({
      questionPhase: "waiting_buzz",
      activeResponderId: "p1",
      playerId: "p1",
      answerValue: "Сатурн",
      currentQuestion: question,
      players: [{ id: "p1", name: "Аня", score: 1000 }],
      failedResponderIds: [],
      chooserPlayerId: "p1",
      defaultChooserPlayerId: "p1",
    });
    expect(result).toEqual({ type: "ignore" });
  });

  it("игнорирует ответ неактивного игрока", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p2",
      playerId: "p1",
      answerValue: "Сатурн",
      currentQuestion: question,
      players: [{ id: "p1", name: "Аня", score: 1000 }],
      failedResponderIds: [],
      chooserPlayerId: "p1",
      defaultChooserPlayerId: "p1",
    });
    expect(result).toEqual({ type: "ignore" });
  });

  it("игнорирует ответ игрока, уже потерявшего попытку", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p1",
      playerId: "p1",
      answerValue: "Сатурн",
      currentQuestion: question,
      players: [{ id: "p1", name: "Аня", score: 1000 }],
      failedResponderIds: ["p1"],
      chooserPlayerId: "p1",
      defaultChooserPlayerId: "p1",
    });
    expect(result).toEqual({ type: "ignore" });
  });

  it("при неверном ответе переводит вопрос в retry, если есть другие игроки", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p1",
      playerId: "p1",
      answerValue: "Марс",
      currentQuestion: question,
      players: [
        { id: "p1", name: "Аня", score: 1000 },
        { id: "p2", name: "Боб", score: 700 },
      ],
      failedResponderIds: [],
      chooserPlayerId: "p1",
      defaultChooserPlayerId: "p1",
    });

    expect(result.type).toBe("incorrect_retry");
    if (result.type !== "incorrect_retry") return;
    expect(result.failedResponderIds).toEqual(["p1"]);
    expect(result.remainingSeconds).toBe(QUESTION_TIME_SECONDS);
    expect(result.players.find((p) => p.id === "p1")?.score).toBe(800);
  });

  it("учитывает normalize (регистр и пробелы) для правильного ответа", () => {
    const result = reduceRegularAnswer({
      questionPhase: "answering",
      activeResponderId: "p1",
      playerId: "p1",
      answerValue: "  сатурн  ",
      currentQuestion: question,
      players: [{ id: "p1", name: "Аня", score: 1000 }],
      failedResponderIds: [],
      chooserPlayerId: "p2",
      defaultChooserPlayerId: "p2",
    });

    expect(result.type).toBe("correct");
    if (result.type !== "correct") return;
    expect(result.players[0]?.score).toBe(1200);
    expect(result.chooserPlayerId).toBe("p1");
  });
});
