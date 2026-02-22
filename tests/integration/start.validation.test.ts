import { buildPreparedPlayers, validateStartPlayers } from "@/features/start/model/playerSetup";

describe("start feature integration", () => {
  it("валидирует ввод и блокирует неуникальные имена/клавиши", () => {
    const errors = validateStartPlayers([
      { name: "Аня", key: "a" },
      { name: "аня", key: "a" },
    ]);

    expect(errors).toContain("Имена игроков должны быть уникальными.");
    expect(errors).toContain("Клавиши игроков должны быть уникальными.");
  });

  it("подготавливает игроков к старту с id и нулевым счетом", () => {
    const prepared = buildPreparedPlayers([
      { name: " Аня ", key: "a" },
      { name: "Боб", key: "b" },
    ]);

    expect(prepared).toEqual([
      expect.objectContaining({ id: "p1", name: "Аня", key: "a", score: 0 }),
      expect.objectContaining({ id: "p2", name: "Боб", key: "b", score: 0 }),
    ]);
  });
});
