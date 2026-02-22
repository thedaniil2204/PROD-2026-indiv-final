import { applyFinalAnswer, mergeFinalScores, parseStakeInput, toFinalParticipants } from "@/features/final/model/finalModelHelpers";

describe("final feature integration", () => {
  it("допускает в финал только игроков с положительным счетом", () => {
    const participants = toFinalParticipants([
      { id: "p1", name: "Аня", score: 300 },
      { id: "p2", name: "Боб", score: 0 },
      { id: "p3", name: "Кира", score: -100 },
    ]);

    expect(participants.map((p) => p.id)).toEqual(["p1"]);
    expect(participants[0]?.finalScore).toBe(300);
  });

  it("применяет ставку и ответ, затем объединяет итоги с общим списком игроков", () => {
    const [participant] = toFinalParticipants([{ id: "p1", name: "Аня", score: 300 }]);
    const withStake = { ...participant, stake: parseStakeInput("200", 300) };
    const answered = applyFinalAnswer(withStake, "Марс", "Сатурн");

    expect(answered.isCorrect).toBe(false);
    expect(answered.finalScore).toBe(100);

    const merged = mergeFinalScores(
      [
        { id: "p1", name: "Аня", score: 300 },
        { id: "p2", name: "Боб", score: 500 },
      ],
      [answered]
    );
    expect(merged.find((p) => p.id === "p1")?.score).toBe(100);
    expect(merged.find((p) => p.id === "p2")?.score).toBe(500);
  });
});
