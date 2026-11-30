import { expect, test } from "@playwright/test";
import { signInAs } from "./helpers";

test("organizer searches and reveals a number with an audit entry", async ({ page }) => {
  await signInAs(page, "organizer");
  await page.goto("/org/fans/");
  await page.getByLabel("Find by ticket code or phone number").fill("PMJ-00002");
  await page.getByRole("button", { name: "Find by ticket code or phone number" }).click();
  const row = page.getByRole("row", { name: /PMJ-00002/ });
  await expect(row).toBeVisible();
  await expect(row).not.toContainText("+254700000002");
  await row.getByRole("button", { name: "Reveal number" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reveal number" }).click();
  await expect(row).toContainText("+254700000002");
  await page.goto("/org/audit/");
  await expect(page.getByText("phone.reveal").first()).toBeVisible();
});
