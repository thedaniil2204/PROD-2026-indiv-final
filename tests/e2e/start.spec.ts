import { expect, test } from "@playwright/test";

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
  await keyInputs.nth(0).press("a");
  await keyInputs.nth(1).press("a");
  await keyInputs.nth(2).press("Space");

  await expect(page.getByText("Клавиши игроков должны быть уникальными.")).toBeVisible();
  await keyInputs.nth(1).press("l");
  await expect(page.getByText("Клавиши игроков должны быть уникальными.")).toHaveCount(0);
  await expect(startButton).toBeEnabled();
});

test("стартовый экран валидирует длину и уникальность имен", async ({ page }) => {
  await page.goto("/");
  const startButton = page.getByRole("button", { name: "Начать" });
  const nameInputs = page.getByLabel("Имя игрока");
  const keyInputs = page.getByLabel("Клавиша для ответа");

  await nameInputs.nth(0).fill("А");
  await nameInputs.nth(1).fill("Аня");
  await nameInputs.nth(2).fill("Аня");
  await keyInputs.nth(0).press("a");
  await keyInputs.nth(1).press("l");
  await keyInputs.nth(2).press("Space");

  await expect(page.getByText("Имя игрока должно содержать минимум 2 символа.")).toBeVisible();
  await expect(page.getByText("Имена игроков должны быть уникальными.")).toBeVisible();
  await expect(startButton).toBeDisabled();
});

test("при валидных данных старт переводит в первый раунд", async ({ page }) => {
  await page.goto("/");
  const nameInputs = page.getByLabel("Имя игрока");
  const keyInputs = page.getByLabel("Клавиша для ответа");

  await nameInputs.nth(0).fill("Аня");
  await nameInputs.nth(1).fill("Боб");
  await nameInputs.nth(2).fill("Кира");
  await keyInputs.nth(0).press("a");
  await keyInputs.nth(1).press("l");
  await keyInputs.nth(2).press("Space");

  await page.getByRole("button", { name: "Начать" }).click();
  await expect(page).toHaveURL(/\/round\/1\/$/);
});
