import { expect, test } from "@playwright/test";

test("Open the split section with no items", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("button", { name: "Are you splitting the bill?" })
    .click();

  await expect(page.getByText("Add an item to split the bill")).toBeVisible();
  await expect(page.getByText(/Person \d+ owes/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();
});
