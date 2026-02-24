import { expect, test } from "@playwright/test";
import { PLAYERS_KEY, readStorageJson, seedStorage } from "./helpers/storage";
import { makeRoundState, seededPlayers } from "./helpers/fixtures";

test("обычный вопрос: штраф, очки и восстановление после reload", async ({ page }) => {
  await seedStorage(page, { players: seededPlayers, roundById: { "1": makeRoundState("1") } });
  await page.goto("/round/1/");

  await page.getByRole("button", { name: "100" }).first().click();
  await expect(page.getByText("Для ответа нажмите свою клавишу")).toBeVisible();

  await page.keyboard.press("a");
  await page.getByPlaceholder("Введите ответ").fill("неверный ответ");
  await page.getByRole("button", { name: "Проверить" }).click();

  await expect(page.getByText("Для ответа нажмите свою клавишу")).toBeVisible({ timeout: 5000 });
  await page.keyboard.press("l");
  await page.getByPlaceholder("Введите ответ").fill("Единорог");
  await page.getByRole("button", { name: "Проверить" }).click();

  await expect(page.getByRole("button", { name: "100" }).first()).toBeVisible({ timeout: 5000 });
  await page.waitForFunction(
    () => {
      const raw = window.localStorage.getItem("tvgame:v1:players");
      if (!raw) return false;
      const players = JSON.parse(raw) as Array<{ id: string; score: number }>;
      return players.find((p) => p.id === "p1")?.score === -100 && players.find((p) => p.id === "p2")?.score === 100;
    },
    undefined,
    { timeout: 15000 }
  );

  await page.reload();
  const players = await readStorageJson<Array<{ id: string; score: number }>>(page, PLAYERS_KEY);
  expect(players?.find((p) => p.id === "p1")?.score).toBe(-100);
  expect(players?.find((p) => p.id === "p2")?.score).toBe(100);
});

test("таймаут обычного вопроса закрывает вопрос и возвращает к табло", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers,
    roundById: {
      "1": makeRoundState("1", {
        view: "question",
        currentQuestionId: 11,
        questionPhase: "waiting_buzz",
        remainingSeconds: 0,
      }),
    },
  });
  await page.goto("/round/1/");

  await expect(page.getByRole("button", { name: "100" }).first()).toBeVisible();
  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:round:1");
    if (!raw) return false;
    const state = JSON.parse(raw) as { answeredCellKeys: string[]; view: string };
    return state.view === "board" && state.answeredCellKeys.includes("1:100");
  });
});

test("во втором раунде первый выбор получает игрок с меньшим счетом", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 400 },
      { ...seededPlayers[1], score: 100 },
      { ...seededPlayers[2], score: 200 },
    ],
  });
  await page.goto("/round/2/");

  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:round:2");
    if (!raw) return false;
    const state = JSON.parse(raw) as { chooserPlayerId: string | null };
    return state.chooserPlayerId === "p2";
  });
});

test("reload в режиме вопроса сохраняет этап и открытый вопрос", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers,
    roundById: {
      "1": makeRoundState("1", {
        view: "question",
        currentQuestionId: 11,
        questionPhase: "waiting_buzz",
        remainingSeconds: 25,
      }),
    },
  });
  await page.goto("/round/1/");
  await expect(page.getByText("Для ответа нажмите свою клавишу")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Для ответа нажмите свою клавишу")).toBeVisible();
  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:round:1");
    if (!raw) return false;
    const state = JSON.parse(raw) as { view: string; currentQuestionId: number | null };
    return state.view === "question" && state.currentQuestionId === 11;
  });
});
