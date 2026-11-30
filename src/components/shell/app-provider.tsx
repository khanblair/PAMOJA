"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import seedData from "@/data/seed.json";
import { createAppService, type AppService } from "@/features/service";
import { LocalStore } from "@/lib/store/local-store";
import { readSession, signIn, signOut } from "@/lib/session";
import { applyTheme, type Theme } from "@/lib/theme";
import { textFor, type Locale, type TextKey } from "@/lib/i18n";
import { appDataSchema, type AppData, type Session } from "@/types";

type AppContextValue = {
  data: AppData;
  service: AppService;
  store: LocalStore;
  session: Session | null;
  ownerKey: string;
  login: (userId: string) => boolean;
  logout: () => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (key: TextKey) => string;
  ready: boolean;
  invalidData: boolean;
  resetInvalidData: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);
const SEED = appDataSchema.parse(seedData);

function deviceOwnerKey(): string {
  try {
    return localStorage.getItem("pamoja:deviceId") ?? "guest";
  } catch {
    return "guest";
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new LocalStore(SEED));
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const service = useMemo(() => createAppService(store, SEED), [store]);
  const [session, setSession] = useState<Session | null>(null);
  const [ownerKey, setOwnerKey] = useState("guest");
  const [locale, changeLocale] = useState<Locale>("en");
  const [theme, changeTheme] = useState<Theme>("system");
  const [themeReady, setThemeReady] = useState(false);
  const [invalidData, setInvalidData] = useState(false);

  useEffect(() => {
    const current = readSession(data);
    setSession(current);
    try {
      let deviceId = localStorage.getItem("pamoja:deviceId");
      if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem("pamoja:deviceId", deviceId);
      }
      setOwnerKey(current?.role === "fan" ? current.userId : deviceId);
      const savedLocale = localStorage.getItem("pamoja:locale");
      if (savedLocale === "sw") changeLocale("sw");
      const savedTheme = localStorage.getItem("pamoja:theme");
      if (savedTheme === "light" || savedTheme === "dark") changeTheme(savedTheme);
      setInvalidData(store.hasInvalidStoredData());
    } catch {
      /* the in-memory copy remains available */
    }
    setThemeReady(true);
    document.documentElement.removeAttribute("data-pamoja-locale");
  }, [data, store]);

  useEffect(() => {
    // A role entry link such as /org/?as=organizer signs in this tab once, then removes the parameter.
    const params = new URLSearchParams(window.location.search);
    const userId = params.get("as");
    if (!userId) return;
    params.delete("as");
    const search = params.toString() ? `?${params.toString()}` : "";
    window.history.replaceState(null, "", window.location.pathname + search + window.location.hash);
    const result = signIn(store.getSnapshot(), userId);
    if (!result.ok) return;
    setSession(result.value);
    setOwnerKey(result.value.role === "fan" ? result.value.userId : deviceOwnerKey());
    service.recordAuth(result.value, "login");
  }, [service, store]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    if (themeReady) applyTheme(theme);
  }, [theme, themeReady]);
  useEffect(() => {
    store.start();
    return () => store.close();
  }, [store]);
  const login = useCallback(
    (userId: string): boolean => {
      const result = signIn(store.getSnapshot(), userId);
      if (!result.ok) return false;
      setSession(result.value);
      setOwnerKey(result.value.role === "fan" ? result.value.userId : deviceOwnerKey());
      service.recordAuth(result.value, "login");
      return true;
    },
    [service, store],
  );

  const logout = useCallback(() => {
    if (session) service.recordAuth(session, "logout");
    signOut();
    setSession(null);
    setOwnerKey(deviceOwnerKey());
  }, [service, session]);

  const setLocale = useCallback((next: Locale) => {
    changeLocale(next);
    try {
      localStorage.setItem("pamoja:locale", next);
    } catch {
      /* still changes this view */
    }
  }, []);
  const setTheme = useCallback((next: Theme) => {
    changeTheme(next);
  }, []);
  const t = useCallback((key: TextKey) => textFor(locale, key), [locale]);
  const resetInvalidData = useCallback(() => {
    store.reset(SEED);
    setInvalidData(false);
  }, [store]);

  return (
    <AppContext.Provider
      value={{
        data,
        service,
        store,
        session,
        ownerKey,
        login,
        logout,
        locale,
        setLocale,
        theme,
        setTheme,
        t,
        ready: themeReady,
        invalidData,
        resetInvalidData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppProvider is missing");
  return context;
}
