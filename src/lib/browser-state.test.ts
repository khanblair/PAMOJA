import { afterEach, describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import en from "@/i18n/en.json";
import sw from "@/i18n/sw.json";
import { textFor } from "./i18n";
import { readSession, signIn, signOut } from "./session";
import { applyTheme } from "./theme";
import { EventBus } from "./bus";

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("browser preferences and session", () => {
  it("keeps English and Swahili dictionaries in parity", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(sw).sort());
    expect(textFor("sw", "register")).toBe(sw.register);
  });

  it("signs in and out per browser tab with an active user", () => {
    const data = createSeed();
    expect(signIn(data, "missing")).toEqual({ ok: false, error: "user_not_found" });
    expect(signIn(data, "organizer").ok).toBe(true);
    expect(readSession(data)?.orgId).toBe("org-main");
    expect(sessionStorage.getItem("pamoja:session")).toBe("organizer");
    expect(localStorage.getItem("pamoja:session")).toBeNull();
    signOut();
    expect(readSession(data)).toBeNull();
  });

  it("applies a saved theme", () => {
    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("pamoja:theme")).toBe("dark");
    applyTheme("system");
    expect(document.documentElement.dataset.theme).toBe("");
  });

  it("allows event-bus restart and safe publication after close", () => {
    const bus = new EventBus("pamoja:test");
    bus.start();
    bus.publish({ type: "store:changed" });
    bus.close();
    expect(() => bus.publish({ type: "store:changed" })).not.toThrow();
    expect(() => bus.start()).not.toThrow();
    bus.close();
  });
});
