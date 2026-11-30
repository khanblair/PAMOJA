"use client";

import { Languages } from "lucide-react";
import { Menu } from "@/components/ui/menu";
import type { Locale } from "@/lib/i18n";
import { useApp } from "./app-provider";

const CHOICES: Array<{ id: Locale; key: "english" | "swahili" }> = [
  { id: "en", key: "english" },
  { id: "sw", key: "swahili" },
];

export function LanguageMenu() {
  const { t, locale, setLocale } = useApp();
  return (
    <Menu
      label={t("language")}
      icon={Languages}
      items={CHOICES.map(({ id, key }) => ({
        id,
        label: t(key),
        checked: locale === id,
        onSelect: () => setLocale(id),
      }))}
    />
  );
}
