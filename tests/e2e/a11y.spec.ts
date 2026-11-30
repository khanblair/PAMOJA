import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { signInAs } from "./helpers";

const ROUTES = {
  public: ["/", "/register/", "/offline/"],
  fan: ["/tickets/", "/messages/", "/settings/"],
  organizer: ["/org/", "/org/fans/", "/org/broadcasts/", "/org/incidents/", "/org/audit/"],
  admin: [
    "/admin/",
    "/admin/organizations/",
    "/admin/stadiums/",
    "/admin/matches/",
    "/admin/users/",
    "/admin/audit/",
    "/admin/retention/",
    "/admin/more/",
  ],
} as const;

async function expectNoSeriousViolations(page: Page, path: string): Promise<void> {
  await page.goto(path);
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((item) =>
    ["serious", "critical"].includes(item.impact ?? ""),
  );
  expect(serious, path).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const [group, paths] of Object.entries(ROUTES)) {
      test(`${group} pages have no serious accessibility violations`, async ({ page }) => {
        if (group === "fan") await signInAs(page, "fan");
        if (group === "organizer") await signInAs(page, "organizer");
        if (group === "admin") await signInAs(page, "admin");
        for (const path of paths) await expectNoSeriousViolations(page, path);
      });
    }
  });
}
