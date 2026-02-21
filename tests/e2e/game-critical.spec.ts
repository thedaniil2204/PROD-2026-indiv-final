import { expect, test } from "@playwright/test";
import {
  PLAYERS_KEY,
  ROUND_KEY,
  type StoredRoundPlayer,
  readStorageJson,
  seedStorage,
} from "./helpers/storage";

const seededPlayers: StoredRoundPlayer[] = [
  { id: "p1", name: "Аня", key: "a", score: 0 },
  { id: "p2", name: "Боб", key: "l", score: 0 },
  { id: "p3", name: "Кира", key: " ", score: 0 },
];

function makeRoundState(roundStatePatch: Record<string, unknown>): Record<string, unknown> {
  return {
    roundId: "1",
    view: "board",
    currentQuestionId: null,
    answeredCellKeys: [],
    questionPhase: "idle",
    activeResponderId: null,
    failedResponderIds: [],
    remainingSeconds: null,
    chooserPlayerId: "p1",
    specialLabel: null,
    specialQuestion: null,
    specialAnswer: null,
    catTargetPlayerId: null,
    catStake: null,
    auctionCurrentBid: null,
    auctionResponderId: null,
    auctionTurnPlayerId: null,
    auctionPassedPlayerIds: [],
    catInBagQuestionIds: [999],
    auctionQuestionIds: [998],
    ...roundStatePatch,
  };
}

test("стартовый экран валидирует имена и уникальность клавиш", async ({ page }) => {
  await page.goto("/");

  const startButton = page.getByRole("button", { name: "Начать" });
  const nameInputs = page.getByLabel("Имя игрока");
  const keyInputs = page.getByLabel("Клавиша для ответа");

  await expect(nameInputs).toHaveCount(3);
  await expect(keyInputs).toHaveCount(3);
  await expect(startButton).toBeDisabled();

  await nameInputs.nth(0).fill("Аня");
  await nameInputs.nth(1).fill("Боб");
  await nameInputs.nth(2).fill("Кира");

  await keyInputs.nth(0).click();
  await keyInputs.nth(0).press("a");
  await keyInputs.nth(1).click();
  await keyInputs.nth(1).press("a");
  await keyInputs.nth(2).click();
  await keyInputs.nth(2).press("Space");

  await expect(page.getByText("Клавиши игроков должны быть уникальными.")).toBeVisible();
  await expect(startButton).toBeDisabled();

  await keyInputs.nth(1).click();
  await keyInputs.nth(1).press("l");

  await expect(page.getByText("Клавиши игроков должны быть уникальными.")).toHaveCount(0);
  await expect(startButton).toBeEnabled();
});

test("обычный вопрос: штраф за ошибку, очки за верный ответ и восстановление после reload", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers,
    roundById: {
      "1": makeRoundState({}),
    },
  });
  await page.goto("/round/1");

  const firstHundredCell = page.getByRole("button", { name: "100" }).first();
  await firstHundredCell.click();

  await expect(page.getByText("Для ответа нажмите свою клавишу")).toBeVisible();

  await page.keyboard.press("a");
  await page.getByPlaceholder("Введите ответ").fill("неверный ответ");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:players");
    if (!raw) return false;
    const players = JSON.parse(raw) as Array<{ id: string; score: number }>;
    return players.find((p) => p.id === "p1")?.score === -100;
  });

  await page.keyboard.press("l");
  await page.getByPlaceholder("Введите ответ").fill("Единорог");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:round:1");
    if (!raw) return false;
    const round = JSON.parse(raw) as { answeredCellKeys: string[] };
    return round.answeredCellKeys.includes("1:100");
  });

  const disabledHundreds = await page
    .getByRole("button", { name: "100" })
    .evaluateAll((buttons) => buttons.filter((button) => (button as HTMLButtonElement).disabled).length);
  expect(disabledHundreds).toBe(1);

  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:players");
    if (!raw) return false;
    const players = JSON.parse(raw) as Array<{ id: string; score: number }>;
    return players.find((p) => p.id === "p2")?.score === 100;
  });

  const playersAfterAnswer = await readStorageJson<Array<{ id: string; score: number }>>(page, PLAYERS_KEY);
  expect(playersAfterAnswer?.find((player) => player.id === "p1")?.score).toBe(-100);
  expect(playersAfterAnswer?.find((player) => player.id === "p2")?.score).toBe(100);

  await page.reload();

  const playersAfterReload = await readStorageJson<Array<{ id: string; score: number }>>(page, PLAYERS_KEY);
  expect(playersAfterReload?.find((player) => player.id === "p1")?.score).toBe(-100);
  expect(playersAfterReload?.find((player) => player.id === "p2")?.score).toBe(100);
});

test("кот в мешке: выбор цели и ставки, затем корректное начисление и передача хода", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 500 },
      { ...seededPlayers[1], score: 500 },
      { ...seededPlayers[2], score: 500 },
    ],
    roundById: {
      "1": makeRoundState({
        view: "question",
        currentQuestionId: 11,
        questionPhase: "cat_choose_target",
        specialLabel: "Космос",
        specialQuestion: "Какая планета в Солнечной системе известна своими яркими кольцами?",
        specialAnswer: "Сатурн",
        catInBagQuestionIds: [11],
      }),
    },
  });
  await page.goto("/round/1");

  await expect(page.getByText("Кому передать Кота в мешке?")).toBeVisible();
  await page.getByRole("button", { name: "Боб" }).click();
  await expect(page.getByText("Выберите ставку:")).toBeVisible();
  await page.getByRole("button", { name: "500", exact: true }).click();

  await page.getByPlaceholder("Введите ответ").fill("Сатурн");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const playersRaw = window.localStorage.getItem("tvgame:v1:players");
    const roundRaw = window.localStorage.getItem("tvgame:v1:round:1");
    if (!playersRaw || !roundRaw) return false;
    const players = JSON.parse(playersRaw) as Array<{ id: string; score: number }>;
    const round = JSON.parse(roundRaw) as { chooserPlayerId: string | null; answeredCellKeys: string[] };
    const p2Score = players.find((p) => p.id === "p2")?.score;
    return p2Score === 1000 && round.chooserPlayerId === "p2" && round.answeredCellKeys.includes("1:100");
  });
});

test("аукцион: торги, пас и ответ победителя с изменением счета", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 300 },
      { ...seededPlayers[1], score: 500 },
      { ...seededPlayers[2], score: 1000 },
    ],
    roundById: {
      "1": makeRoundState({
        view: "question",
        currentQuestionId: 12,
        questionPhase: "auction_bidding",
        specialLabel: "Технологии",
        specialQuestion: "Как расшифровывается аббревиатура CPU?",
        specialAnswer: "Central Processing Unit",
        auctionTurnPlayerId: "p1",
        auctionQuestionIds: [12],
      }),
    },
  });
  await page.goto("/round/1");

  await expect(page.getByText("Ход: Аня")).toBeVisible();
  await page.getByPlaceholder("Ставка").fill("200");
  await page.getByRole("button", { name: "Сделать ставку" }).click();

  await expect(page.getByText("Ход: Боб")).toBeVisible();
  await page.getByPlaceholder("Ставка").fill("300");
  await page.getByRole("button", { name: "Сделать ставку" }).click();

  await expect(page.getByText("Ход: Кира")).toBeVisible();
  await page.getByPlaceholder("Ставка").fill("400");
  await page.getByRole("button", { name: "Сделать ставку" }).click();

  await expect(page.getByText("Ход: Аня")).toBeVisible();
  await page.getByRole("button", { name: "Пас" }).click();

  await expect(page.getByText("Ход: Боб")).toBeVisible();
  await page.getByRole("button", { name: "Пас" }).click();

  await expect(page.getByText("Отвечает победитель аукциона: Кира")).toBeVisible();
  await page.getByPlaceholder("Введите ответ").fill("Central Processing Unit");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const playersRaw = window.localStorage.getItem("tvgame:v1:players");
    const roundRaw = window.localStorage.getItem("tvgame:v1:round:1");
    if (!playersRaw || !roundRaw) return false;
    const players = JSON.parse(playersRaw) as Array<{ id: string; score: number }>;
    const round = JSON.parse(roundRaw) as { chooserPlayerId: string | null; answeredCellKeys: string[] };
    const p3Score = players.find((p) => p.id === "p3")?.score;
    return p3Score === 1400 && round.chooserPlayerId === "p3" && round.answeredCellKeys.includes("1:200");
  });
});

test("финал: играют только участники с положительным счетом, ставки и итоговый победитель", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 500 },
      { ...seededPlayers[1], score: -100 },
      { ...seededPlayers[2], score: 200 },
    ],
  });
  await page.goto("/final");

  await expect(page.getByText("Тема финала: Технологии и логика")).toBeVisible();
  await expect(page.getByText("Боб")).toHaveCount(0);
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

  await expect(page.getByText("Правильный ответ: Стек")).toBeVisible();
  await page.getByRole("button", { name: "Показать победителя" }).click();

  await expect(page.getByText("Победитель")).toBeVisible();
  await expect(page.getByText("Аня")).toBeVisible();

  await page.waitForFunction(() => {
    const raw = window.localStorage.getItem("tvgame:v1:players");
    if (!raw) return false;
    const players = JSON.parse(raw) as Array<{ id: string; score: number }>;
    const p1 = players.find((p) => p.id === "p1")?.score;
    const p2 = players.find((p) => p.id === "p2")?.score;
    const p3 = players.find((p) => p.id === "p3")?.score;
    return p1 === 800 && p2 === -100 && p3 === 100;
  });

  const finalPlayers = await readStorageJson<Array<{ id: string; score: number }>>(page, PLAYERS_KEY);
  expect(finalPlayers?.find((player) => player.id === "p1")?.score).toBe(800);
  expect(finalPlayers?.find((player) => player.id === "p2")?.score).toBe(-100);
  expect(finalPlayers?.find((player) => player.id === "p3")?.score).toBe(100);
  expect(await readStorageJson(page, ROUND_KEY("1"))).toBeNull();
});
