import { expect, test } from "@playwright/test";

test("splits an item between people with the tip", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Tip").fill("20");
  await page
    .getByRole("button", { name: "Are you splitting the bill?" })
    .click();
  await page.getByLabel("Number of people").fill("4");
  await page.getByLabel("Number of people").blur();

  await page.getByRole("button", { name: "Add item" }).click();
  await page.getByLabel("Item price").fill("100");
  await page.getByLabel("Item price").blur();

  await expect(page.getByText("30.00", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Person 1 owes")).toBeVisible();
});
