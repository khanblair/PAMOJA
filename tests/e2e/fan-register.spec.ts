import { expect, test } from "@playwright/test";
import { choose } from "./helpers";

test("a fan registers, checks in, and deletes a ticket", async ({ page }) => {
  await page.goto("/register/");
  await choose(page, "Stadium", /Mandela National Stadium/);
  await choose(page, "Match", /Group match A/);
  await choose(page, "Your country", "Uganda");
  await page.getByLabel("Ticket code").fill("TEST-12345");
  await page.getByLabel("Phone number", { exact: true }).fill("700000888");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Register my ticket" }).click();
  await expect(page.getByRole("heading", { name: "Confirm your number" })).toBeVisible();
  await page.getByLabel("Six-digit code").fill("123456");
  await page.getByRole("button", { name: "Confirm number" }).click();
  await expect(page.getByRole("heading", { name: "You're on the register" })).toBeVisible();
  await page.getByRole("link", { name: "My tickets" }).last().click();
  await expect(page.getByText("TEST-12345").first()).toBeVisible();
  await page.getByRole("button", { name: "I'm safe" }).click();
  await expect(page.getByRole("status").last()).toContainText("I'm safe");
  await page.getByRole("button", { name: "Delete this registration" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete registration" }).click();
  await expect(page.getByText("No tickets yet.", { exact: false })).toBeVisible();
});
