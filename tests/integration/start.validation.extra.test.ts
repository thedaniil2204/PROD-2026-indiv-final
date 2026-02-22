import { MAX_NAME_LENGTH, validateStartPlayers } from "@/features/start/model/playerSetup";

describe("start validation extra integration", () => {
  it("возвращает ошибку при количестве игроков меньше минимума", () => {
    const errors = validateStartPlayers([{ name: "Аня", key: "a" }]);
    expect(errors).toContain("Количество игроков должно быть от 2 до 6.");
  });

  it("возвращает ошибку при пустом имени игрока", () => {
    const errors = validateStartPlayers([
      { name: "", key: "a" },
      { name: "Боб", key: "b" },
    ]);
    expect(errors).toContain("Заполните имя каждого игрока.");
  });

  it("возвращает ошибку при слишком коротком имени", () => {
    const errors = validateStartPlayers([
      { name: "Я", key: "a" },
      { name: "Боб", key: "b" },
    ]);
    expect(errors).toContain("Имя игрока должно содержать минимум 2 символа.");
  });

  it("возвращает ошибку при слишком длинном имени", () => {
    const longName = "А".repeat(MAX_NAME_LENGTH + 1);
    const errors = validateStartPlayers([
      { name: longName, key: "a" },
      { name: "Боб", key: "b" },
    ]);
    expect(errors).toContain(`Имя игрока не должно превышать ${MAX_NAME_LENGTH} символов.`);
  });

  it("возвращает ошибку при незаполненной клавише", () => {
    const errors = validateStartPlayers([
      { name: "Аня", key: "" },
      { name: "Боб", key: "b" },
    ]);
    expect(errors).toContain("Назначьте клавишу ответа каждому игроку.");
  });

  it("считает пробел такой же клавишей и проверяет уникальность", () => {
    const errors = validateStartPlayers([
      { name: "Аня", key: " " },
      { name: "Боб", key: " " },
    ]);
    expect(errors).toContain("Клавиши игроков должны быть уникальными.");
  });
});
