import { expect, test } from "@playwright/test";
import { readStorageJson, seedStorage } from "./helpers/storage";
import { seededPlayers } from "./helpers/fixtures";

test("в финале участвуют только игроки с положительным счетом", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 500 },
      { ...seededPlayers[1], score: -100 },
      { ...seededPlayers[2], score: 200 },
    ],
  });
  await page.goto("/final/");
  await expect(page.getByText("Тема финала: Технологии и логика")).toBeVisible();
  await expect(page.getByText("Боб")).toHaveCount(0);
});

test("финал: ставки, ответы и сохранение итоговых очков", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 500 },
      { ...seededPlayers[1], score: -100 },
      { ...seededPlayers[2], score: 200 },
    ],
  });
  await page.goto("/final/");

  await page.getByRole("button", { name: "Далее" }).click();
  await page.getByPlaceholder("Ставка").fill("300");
  await page.getByRole("button", { name: "Готово" }).click();
  await page.getByPlaceholder("Ставка").fill("100");
  await page.getByRole("button", { name: "Готово" }).click();

  await page.getByRole("button", { name: "Готов" }).click();
  await page.getByPlaceholder("Ваш ответ").fill("стек");
  await page.getByRole("button", { name: "Ответить" }).click();
  await page.getByRole("button", { name: "Готов" }).click();
  await page.getByPlaceholder("Ваш ответ").fill("очередь");
  await page.getByRole("button", { name: "Ответить" }).click();
  await page.getByRole("button", { name: "Показать победителя" }).click();

  const finalPlayers = await readStorageJson<Array<{ id: string; score: number }>>(
    page,
    "tvgame:v1:players"
  );
  expect(finalPlayers?.find((p) => p.id === "p1")?.score).toBe(800);
  expect(finalPlayers?.find((p) => p.id === "p2")?.score).toBe(-100);
  expect(finalPlayers?.find((p) => p.id === "p3")?.score).toBe(100);
});

test("кнопка рестарта в финале очищает состояние и ведет на старт", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 700 },
      { ...seededPlayers[1], score: 300 },
      { ...seededPlayers[2], score: 100 },
    ],
    finalState: {
      phase: "result",
      participants: [
        { ...seededPlayers[0], score: 700, finalScore: 800, stake: 100, answer: "стек", isCorrect: true },
      ],
      allPlayers: [{ ...seededPlayers[0], score: 800 }],
      currentStakeIndex: 0,
      currentAnswerIndex: 0,
      activePlayerId: null,
      remainingSeconds: null,
      stakeInput: "",
      answerInput: "",
    },
  });
  await page.goto("/final/");
  await page.getByRole("button", { name: "Играть снова" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("финал: если все игроки с неположительным счетом, показывается завершение игры", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 0 },
      { ...seededPlayers[1], score: -200 },
      { ...seededPlayers[2], score: -10 },
    ],
  });
  await page.goto("/final/");
  await expect(page.getByText("Нет игроков с положительным счетом. Игра завершена.")).toBeVisible();
});

test("финал: неверный ответ уменьшает счет на сумму ставки", async ({ page }) => {
  await seedStorage(page, {
    players: [{ ...seededPlayers[0], score: 500 }, { ...seededPlayers[1], score: 200 }],
  });
  await page.goto("/final/");
  await page.getByRole("button", { name: "Далее" }).click();

  await page.getByPlaceholder("Ставка").fill("100");
  await page.getByRole("button", { name: "Готово" }).click();
  await page.getByPlaceholder("Ставка").fill("50");
  await page.getByRole("button", { name: "Готово" }).click();

  await page.getByRole("button", { name: "Готов" }).click();
  await page.getByPlaceholder("Ваш ответ").fill("ошибка");
  await page.getByRole("button", { name: "Ответить" }).click();
  await page.getByRole("button", { name: "Готов" }).click();
  await page.getByPlaceholder("Ваш ответ").fill("ошибка");
  await page.getByRole("button", { name: "Ответить" }).click();
  await page.getByRole("button", { name: "Показать победителя" }).click();

  const players = await readStorageJson<Array<{ id: string; score: number }>>(page, "tvgame:v1:players");
  expect(players?.find((p) => p.id === "p1")?.score).toBe(400);
  expect(players?.find((p) => p.id === "p2")?.score).toBe(150);
});
