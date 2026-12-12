import { expect, test } from "@playwright/test";

test("Item shared by three people", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Tip").fill("0");
  await page.getByLabel("Tip").blur();
  await page
    .getByRole("button", { name: "Are you splitting the bill?" })
    .click();
  await page.getByLabel("Number of people").fill("3");
  await page.getByLabel("Number of people").blur();

  await page.getByRole("button", { name: "Add item" }).click();
  await page.getByLabel("Item price").fill("10.00");
  await page.getByLabel("Item price").blur();

  await expect(page.getByText("Person 1 owes")).toBeVisible();
  await expect(page.getByText("Person 2 owes")).toBeVisible();
  await expect(page.getByText("Person 3 owes")).toBeVisible();
  await expect(page.getByText("3.34", { exact: true })).toHaveCount(1);
  await expect(page.getByText("3.33", { exact: true })).toHaveCount(2);
});
