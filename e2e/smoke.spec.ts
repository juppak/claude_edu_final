import { expect, test } from "@playwright/test";

test("로그인하지 않으면 일기 대신 로그인 화면이 열린다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page).toHaveTitle("로그인 | 하루 세 줄");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("하루 세 줄");
});
