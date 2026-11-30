import type { Page } from "@playwright/test";

type UserId = "fan" | "organizer" | "admin";

/** Signs the page in as a seeded user. The session lives in this tab's sessionStorage. */
export async function signInAs(page: Page, userId: UserId): Promise<void> {
  await page.addInitScript((id) => sessionStorage.setItem("pamoja:session", id), userId);
}

/** Picks an option in the shared Select component (a combobox, not a native select). */
export async function choose(
  page: Page,
  label: string | RegExp,
  option: string | RegExp,
): Promise<void> {
  await page.getByRole("combobox", { name: label, exact: typeof label === "string" }).click();
  await page.getByRole("option", { name: option }).click();
}
