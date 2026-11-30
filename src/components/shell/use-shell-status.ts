"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Online state, service worker updates and the install prompt for the whole app. */
export function useShellStatus() {
  const [offline, setOffline] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();
    const prompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallEvent);
    };
    const ready = (event: MessageEvent) => {
      if (event.data?.type === "PAMOJA_UPDATE_READY") setUpdateReady(true);
    };
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    window.addEventListener("beforeinstallprompt", prompt);
    navigator.serviceWorker?.addEventListener("message", ready);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("beforeinstallprompt", prompt);
      navigator.serviceWorker?.removeEventListener("message", ready);
    };
  }, []);

  function install() {
    void installPrompt?.prompt();
    setInstallPrompt(null);
  }

  return { offline, updateReady, canInstall: installPrompt !== null, install };
}
