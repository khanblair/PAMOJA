import { expect, test } from "@playwright/test";
import { choose, signInAs } from "./helpers";

test("a safety broadcast sent in one tab appears in the fan tab", async ({ context }) => {
  const organizer = await context.newPage();
  const fan = await context.newPage();
  await signInAs(organizer, "organizer");
  await signInAs(fan, "fan");
  await fan.goto("/messages/");
  await expect(fan.getByRole("heading", { name: "Messages" })).toBeVisible();
  await organizer.goto("/org/broadcasts/");
  await choose(organizer, "Stadium", /Mandela National Stadium/);
  await choose(organizer, "Template", "Gate closed");
  await organizer.getByRole("button", { name: /Send broadcast/ }).click();
  await organizer.getByRole("dialog").getByRole("button", { name: "Send broadcast" }).click();
  await expect(fan.getByText("Gate C is closed. Please use Gate D.").first()).toBeVisible();
});
