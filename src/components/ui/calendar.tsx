"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import {
  addDays,
  addMonths,
  clampIso,
  monthGrid,
  monthLabel,
  parseIso,
  todayEat,
  weekdayIndex,
  weekdayNames,
} from "@/lib/calendar";
import { IconButton } from "./icon-button";

type CalendarProps = {
  value: string;
  min?: string;
  max?: string;
  clearable?: boolean;
  onSelect: (iso: string) => void;
  onClear: () => void;
};

const WEEK_START = 1;

export function Calendar({ value, min, max, clearable, onSelect, onClear }: CalendarProps) {
  const { t, locale } = useApp();
  const headingId = useId();
  const [today] = useState(todayEat);
  const [focused, setFocused] = useState(() => clampIso(parseIso(value) ? value : today, min, max));
  const grid = useRef<HTMLTableElement>(null);
  const keyboardMove = useRef(false);
  const parts = parseIso(focused) ?? parseIso(today)!;
  const names = weekdayNames(locale, "short", WEEK_START);
  const fullNames = weekdayNames(locale, "long", WEEK_START);
  const inRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max);

  useEffect(() => {
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    // Focus enters the grid once, when the calendar opens.
  }, []);

  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [focused]);

  function move(next: string) {
    keyboardMove.current = true;
    setFocused(clampIso(next, min, max));
  }

  function onKeyDown(event: KeyboardEvent) {
    const weekday = weekdayIndex(focused, WEEK_START);
    const moves: Record<string, string> = {
      ArrowLeft: addDays(focused, -1),
      ArrowRight: addDays(focused, 1),
      ArrowUp: addDays(focused, -7),
      ArrowDown: addDays(focused, 7),
      Home: addDays(focused, -weekday),
      End: addDays(focused, 6 - weekday),
      PageUp: addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: addMonths(focused, event.shiftKey ? 12 : 1),
    };
    if (moves[event.key]) {
      event.preventDefault();
      move(moves[event.key]);
    }
  }

  function shift(months: number) {
    setFocused((current) => clampIso(addMonths(current, months), min, max));
  }

  return (
    <div className="calendar">
      <div className="calendar-head">
        <IconButton label={t("previousYear")} icon={ChevronsLeft} onClick={() => shift(-12)} />
        <IconButton label={t("previousMonth")} icon={ChevronLeft} onClick={() => shift(-1)} />
        <h2 id={headingId} className="calendar-title" aria-live="polite">
          {monthLabel(locale, parts.year, parts.month)}
        </h2>
        <IconButton label={t("nextMonth")} icon={ChevronRight} onClick={() => shift(1)} />
        <IconButton label={t("nextYear")} icon={ChevronsRight} onClick={() => shift(12)} />
      </div>
      <table ref={grid} className="calendar-grid" role="grid" aria-labelledby={headingId}>
        <thead>
          <tr>
            {names.map((name, index) => (
              <th key={fullNames[index]} scope="col" abbr={fullNames[index]}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody onKeyDown={onKeyDown}>
          {monthGrid(parts.year, parts.month, WEEK_START).map((week) => (
            <tr key={week.find(Boolean)?.iso}>
              {week.map((cell, index) => (
                <td key={cell?.iso ?? `blank-${index}`} aria-selected={cell?.iso === value}>
                  {cell && (
                    <button
                      type="button"
                      className={dayClass(cell.iso, value, today)}
                      tabIndex={cell.iso === focused ? 0 : -1}
                      disabled={!inRange(cell.iso)}
                      aria-current={cell.iso === today ? "date" : undefined}
                      aria-label={dayLabel(cell.iso, locale)}
                      onClick={() => onSelect(cell.iso)}
                    >
                      {cell.day}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="calendar-foot">
        <button
          type="button"
          className="button quiet small"
          disabled={!inRange(today)}
          onClick={() => onSelect(today)}
        >
          {t("today")}
        </button>
        {clearable && (
          <button type="button" className="button quiet small" onClick={onClear}>
            {t("clearDate")}
          </button>
        )}
      </div>
    </div>
  );
}

function dayClass(iso: string, value: string, today: string): string {
  return ["calendar-day", iso === value ? "selected" : "", iso === today ? "today" : ""]
    .filter(Boolean)
    .join(" ");
}

function dayLabel(iso: string, locale: string): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  return new Intl.DateTimeFormat(locale === "sw" ? "sw-KE" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(parts.year, parts.month - 1, parts.day)));
}
