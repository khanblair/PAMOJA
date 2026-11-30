import { appDataSchema, type AppData } from "@/types";
import { EventBus } from "@/lib/bus";
import type { DataStore } from "./types";

const KEY = "pamoja:data";

export class LocalStore implements DataStore {
  private snapshot: AppData;
  private readonly seed: AppData;
  private readonly listeners = new Set<() => void>();
  private readonly bus = new EventBus();
  private invalidStoredData = false;
  private storageError = false;
  private unsubscribeBus?: () => void;
  private readonly onStorage = (event: StorageEvent): void => {
    if (event.key === KEY) this.load();
  };

  constructor(seed: AppData) {
    this.seed = appDataSchema.parse(seed);
    this.snapshot = this.seed;
    if (typeof window !== "undefined") this.load();
  }

  getSnapshot = (): AppData => this.snapshot;
  getServerSnapshot = (): AppData => this.seed;
  hasInvalidStoredData = (): boolean => this.invalidStoredData;
  hasStorageError = (): boolean => this.storageError;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  start(): void {
    if (typeof window === "undefined" || this.unsubscribeBus) return;
    window.addEventListener("storage", this.onStorage);
    this.bus.start();
    this.unsubscribeBus = this.bus.subscribe((event) => {
      if (event.type === "store:changed") this.load();
    });
  }

  update = (mutator: (current: AppData) => AppData): void => {
    const next = appDataSchema.parse(mutator(this.snapshot));
    this.snapshot = next;
    this.invalidStoredData = false;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
        this.storageError = false;
      } catch {
        this.storageError = true;
      }
    }
    this.notify();
    if (!this.storageError) this.bus.publish({ type: "store:changed" });
  };

  reset = (seed: AppData): void => this.update(() => structuredClone(seed));
  close(): void {
    if (typeof window !== "undefined") window.removeEventListener("storage", this.onStorage);
    this.unsubscribeBus?.();
    this.unsubscribeBus = undefined;
    this.bus.close();
  }

  private load(): void {
    if (typeof window === "undefined") return;
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(KEY);
    } catch {
      return;
    }
    if (!raw) {
      this.snapshot = this.seed;
      this.notify();
      return;
    }
    try {
      const parsed = appDataSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        this.invalidStoredData = true;
        this.notify();
        return;
      }
      if (parsed.data.meta.seedVersion !== this.seed.meta.seedVersion) {
        this.replaceWithSeed();
        return;
      }
      this.snapshot = parsed.data;
      this.invalidStoredData = false;
      this.notify();
    } catch {
      this.invalidStoredData = true;
      this.notify();
    }
  }

  /** Saved data from another seed version no longer matches the app, so it starts again from the seed. */
  private replaceWithSeed(): void {
    this.snapshot = this.seed;
    this.invalidStoredData = false;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(this.seed));
    } catch {
      /* the in-memory copy remains available */
    }
    this.notify();
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}
