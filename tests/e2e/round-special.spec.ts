import { expect, test } from "@playwright/test";
import { seedStorage } from "./helpers/storage";
import { makeRoundState, seededPlayers } from "./helpers/fixtures";

test("кот в мешке: выбор цели, ставки и корректное начисление", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers.map((p) => ({ ...p, score: 500 })),
    roundById: {
      "1": makeRoundState("1", {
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
  await page.goto("/round/1/");

  await page.getByRole("button", { name: "Боб" }).click();
  await page.getByRole("button", { name: "500", exact: true }).click();
  await page.getByPlaceholder("Введите ответ").fill("Сатурн");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const playersRaw = window.localStorage.getItem("tvgame:v1:players");
    if (!playersRaw) return false;
    const players = JSON.parse(playersRaw) as Array<{ id: string; score: number }>;
    return players.find((p) => p.id === "p2")?.score === 1000;
  });
});

test("кот в мешке: неверный ответ уменьшает счет цели", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers.map((p) => ({ ...p, score: 500 })),
    roundById: {
      "1": makeRoundState("1", {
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
  await page.goto("/round/1/");

  await page.getByRole("button", { name: "Кира" }).click();
  await page.getByRole("button", { name: "500", exact: true }).click();
  await page.getByPlaceholder("Введите ответ").fill("Марс");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const playersRaw = window.localStorage.getItem("tvgame:v1:players");
    if (!playersRaw) return false;
    const players = JSON.parse(playersRaw) as Array<{ id: string; score: number }>;
    return players.find((p) => p.id === "p3")?.score === 0;
  });
});

test("аукцион: торги и победа лидера после пасов", async ({ page }) => {
  await seedStorage(page, {
    players: [
      { ...seededPlayers[0], score: 300 },
      { ...seededPlayers[1], score: 500 },
      { ...seededPlayers[2], score: 1000 },
    ],
    roundById: {
      "1": makeRoundState("1", {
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
  await page.goto("/round/1/");

  await page.getByPlaceholder("Ставка").fill("200");
  await page.getByRole("button", { name: "Сделать ставку" }).click();
  await page.getByPlaceholder("Ставка").fill("300");
  await page.getByRole("button", { name: "Сделать ставку" }).click();
  await page.getByPlaceholder("Ставка").fill("400");
  await page.getByRole("button", { name: "Сделать ставку" }).click();
  await page.getByRole("button", { name: "Пас" }).click();
  await page.getByRole("button", { name: "Пас" }).click();
  await page.getByPlaceholder("Введите ответ").fill("Central Processing Unit");
  await page.getByRole("button", { name: "Проверить" }).click();

  await page.waitForFunction(() => {
    const playersRaw = window.localStorage.getItem("tvgame:v1:players");
    if (!playersRaw) return false;
    const players = JSON.parse(playersRaw) as Array<{ id: string; score: number }>;
    return players.find((p) => p.id === "p3")?.score === 1400;
  });
});
