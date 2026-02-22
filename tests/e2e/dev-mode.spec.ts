import { expect, test } from "@playwright/test";
import { seedStorage } from "./helpers/storage";
import { makeRoundState, seededPlayers } from "./helpers/fixtures";

test("dev mode: включение по slider и подсказка по спецклетке", async ({ page }) => {
  await seedStorage(page, {
    players: seededPlayers,
    roundById: {
      "1": makeRoundState("1", {
        catInBagQuestionIds: [11],
      }),
    },
  });
  await page.goto("/round/1/");

  await page.getByRole("button", { name: "Включить dev mode" }).click();
  await expect(page.getByText("DEV MODE")).toBeVisible();
  await expect(page.getByText("CAT")).toBeVisible();
});
