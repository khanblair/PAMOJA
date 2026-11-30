"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { Menu } from "@/components/ui/menu";
import { fill } from "@/lib/i18n";
import type { Theme } from "@/lib/theme";
import { useApp } from "./app-provider";

const CHOICES: Array<{ id: Theme; icon: typeof Sun }> = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
];

/** One icon button. It shows the current theme and opens Light, Dark and System. */
export function ThemeMenu() {
  const { t, theme, setTheme } = useApp();
  const current = CHOICES.find((choice) => choice.id === theme) ?? CHOICES[2];
  return (
    <Menu
      label={fill(t("themeCurrent"), { theme: t(theme) })}
      icon={current.icon}
      items={CHOICES.map(({ id, icon }) => ({
        id,
        icon,
        label: t(id),
        checked: theme === id,
        onSelect: () => setTheme(id),
      }))}
    />
  );
}
