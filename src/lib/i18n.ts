import en from "@/i18n/en.json";
import sw from "@/i18n/sw.json";

export type Locale = "en" | "sw";
export type TextKey = keyof typeof en;
const translations: Record<Locale, typeof en> = { en, sw };

export function textFor(locale: Locale, key: TextKey): string {
  return translations[locale][key];
}

export function fill(text: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    text,
  );
}
