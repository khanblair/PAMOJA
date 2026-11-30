export type DateParts = { year: number; month: number; day: number };
export type EatParts = { date: string; hour: number; minute: number };
export type CalendarDay = { iso: string; day: number } | null;

/** East Africa Time is UTC+3 all year. Kenya, Tanzania and Uganda do not use daylight saving. */
const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

function toIso({ year, month, day }: DateParts): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseIso(value: string): DateParts | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const valid = parts.month >= 1 && parts.month <= 12 && parts.day >= 1;
  return valid && parts.day <= daysInMonth(parts.year, parts.month) ? parts : null;
}

function fromTime(time: number): string {
  const date = new Date(time);
  return toIso({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

function toTime(iso: string): number {
  const parts = parseIso(iso);
  return parts ? Date.UTC(parts.year, parts.month - 1, parts.day) : Number.NaN;
}

export function addDays(iso: string, days: number): string {
  return fromTime(toTime(iso) + days * DAY_MS);
}

/** Moves by whole months and keeps the day when the new month is long enough. */
export function addMonths(iso: string, months: number): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const index = parts.year * 12 + (parts.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return toIso({ year, month, day: Math.min(parts.day, daysInMonth(year, month)) });
}

export function clampIso(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/** Index 0 to 6 of a date inside its week, where the week starts on weekStart (0 is Sunday). */
export function weekdayIndex(iso: string, weekStart = 1): number {
  const day = new Date(toTime(iso)).getUTCDay();
  return (day - weekStart + 7) % 7;
}

/** Up to six weeks of seven cells. Days outside the month are null. */
export function monthGrid(year: number, month: number, weekStart = 1): CalendarDay[][] {
  const first = toIso({ year, month, day: 1 });
  const offset = weekdayIndex(first, weekStart);
  const cells: CalendarDay[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth(year, month); day++) {
    cells.push({ iso: toIso({ year, month, day }), day });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
}

const INTL_LOCALE: Record<string, string> = { en: "en-GB", sw: "sw-KE" };
const intlLocale = (locale: string): string => INTL_LOCALE[locale] ?? "en-GB";

export function weekdayNames(locale: string, style: "short" | "long", weekStart = 1): string[] {
  const format = new Intl.DateTimeFormat(intlLocale(locale), { weekday: style, timeZone: "UTC" });
  // 2024-01-07 is a Sunday.
  return Array.from({ length: 7 }, (_, index) =>
    format.format(new Date(Date.UTC(2024, 0, 7 + ((weekStart + index) % 7)))),
  );
}

export function monthLabel(locale: string, year: number, month: number): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function formatDate(iso: string, locale: string): string {
  const time = toTime(iso);
  if (Number.isNaN(time)) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(time));
}

/** Today's date in East Africa Time. */
export function todayEat(): string {
  return fromTime(Date.now() + EAT_OFFSET_MS);
}

/** Splits a UTC ISO timestamp into East Africa Time date, hour and minute. */
export function isoToEat(iso: string): EatParts | null {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  const local = new Date(time + EAT_OFFSET_MS);
  return {
    date: toIso({
      year: local.getUTCFullYear(),
      month: local.getUTCMonth() + 1,
      day: local.getUTCDate(),
    }),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
  };
}

/** Builds a UTC ISO timestamp from an East Africa Time date, hour and minute. */
export function eatToIso(date: string, hour: number, minute: number): string {
  const parts = parseIso(date);
  if (!parts) return "";
  const utc = Date.UTC(parts.year, parts.month - 1, parts.day, hour, minute) - EAT_OFFSET_MS;
  return new Date(utc).toISOString();
}
