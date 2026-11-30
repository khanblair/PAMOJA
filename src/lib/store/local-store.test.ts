import { afterEach, describe, expect, it, vi } from "vitest";
import { createSeed } from "@/data/seed";
import { LocalStore } from "./local-store";

afterEach(() => window.localStorage.clear());

describe("LocalStore", () => {
  it("rejects invalid browser data and recovers from the seed", () => {
    window.localStorage.setItem("pamoja:data", JSON.stringify({ registrations: "not-a-list" }));
    const seed = createSeed();
    const store = new LocalStore(seed);
    store.start();
    expect(store.hasInvalidStoredData()).toBe(true);
    expect(store.getSnapshot().registrations).toHaveLength(61);
    store.reset(seed);
    expect(store.hasInvalidStoredData()).toBe(false);
    expect(JSON.parse(window.localStorage.getItem("pamoja:data")!).registrations).toHaveLength(61);
    store.close();
  });

  it("keeps the new in-memory value when browser storage is full", () => {
    const seed = createSeed();
    const store = new LocalStore(seed);
    store.start();
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    store.update((data) => ({ ...data, registrations: data.registrations.slice(0, 2) }));
    expect(store.getSnapshot().registrations).toHaveLength(2);
    expect(store.hasStorageError()).toBe(true);
    write.mockRestore();
    store.close();
  });

  it("can publish after StrictMode-style effect cleanup and restart", () => {
    const seed = createSeed();
    const store = new LocalStore(seed);
    store.start();
    store.close();
    store.start();
    expect(() =>
      store.update((data) => ({ ...data, registrations: data.registrations.slice(0, 2) })),
    ).not.toThrow();
    expect(store.getSnapshot().registrations).toHaveLength(2);
    store.close();
  });

  it("loads a valid update from another tab through the storage event", () => {
    const seed = createSeed();
    const store = new LocalStore(seed);
    store.start();
    const next = { ...seed, registrations: seed.registrations.slice(0, 1) };
    window.localStorage.setItem("pamoja:data", JSON.stringify(next));
    window.dispatchEvent(
      new StorageEvent("storage", { key: "pamoja:data", newValue: JSON.stringify(next) }),
    );
    expect(store.getSnapshot().registrations).toHaveLength(1);
    store.close();
  });

  it("replaces saved data from an older seed version", () => {
    const seed = createSeed();
    const old = { ...seed, meta: { ...seed.meta, seedVersion: seed.meta.seedVersion - 1 } };
    old.users = old.users.filter((user) => user.id !== "organizer");
    window.localStorage.setItem("pamoja:data", JSON.stringify(old));
    const store = new LocalStore(seed);
    expect(store.getSnapshot().users.some((user) => user.id === "organizer")).toBe(true);
    expect(store.hasInvalidStoredData()).toBe(false);
    const saved = JSON.parse(window.localStorage.getItem("pamoja:data")!);
    expect(saved.meta.seedVersion).toBe(seed.meta.seedVersion);
    store.close();
  });
});
