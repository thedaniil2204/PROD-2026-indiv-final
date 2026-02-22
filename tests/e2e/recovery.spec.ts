import { expect, test } from "@playwright/test";
import { makeRoundState, seededPlayers } from "./helpers/fixtures";
import { seedStorage } from "./helpers/storage";

test("стартовый экран восстанавливает пользователя в round/1 при сохраненной игре", async ({ page }) => {
  await seedStorage(page, { players: seededPlayers, roundById: { "1": makeRoundState("1") } });
  await page.goto("/");
  await expect(page).toHaveURL(/\/round\/1\/$/);
});

test("стартовый экран восстанавливает пользователя в round/2", async ({ page }) => {
  await seedStorage(page, { players: seededPlayers, roundById: { "2": makeRoundState("2") } });
  await page.goto("/");
  await expect(page).toHaveURL(/\/round\/2\/$/);
});

test("стартовый экран восстанавливает пользователя в финал", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers,
    finalState: {
      phase: "stake_intro",
      participants: [
        { ...seededPlayers[0], finalScore: 10, stake: null, answer: null, isCorrect: null },
        { ...seededPlayers[1], finalScore: 20, stake: null, answer: null, isCorrect: null },
      ],
      allPlayers: seededPlayers,
      currentStakeIndex: 0,
      currentAnswerIndex: 0,
      activePlayerId: null,
      remainingSeconds: null,
      stakeInput: "",
      answerInput: "",
    },
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/final\/$/);
});
