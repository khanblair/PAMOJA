"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { eatToIso, isoToEat } from "@/lib/calendar";
import { DatePicker } from "./date-picker";
import { Select, type SelectOption } from "./select";

type DateTimePickerProps = {
  id?: string;
  value: string;
  onChange: (iso: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  "aria-describedby"?: string;
};

const HOURS: SelectOption[] = Array.from({ length: 24 }, (_, hour) => ({
  value: String(hour),
  label: String(hour).padStart(2, "0"),
}));
const MINUTE_STEP = 5;

function minuteOptions(current: number): SelectOption[] {
  const minutes = new Set(Array.from({ length: 60 / MINUTE_STEP }, (_, i) => i * MINUTE_STEP));
  minutes.add(current);
  return [...minutes]
    .sort((a, b) => a - b)
    .map((minute) => ({ value: String(minute), label: String(minute).padStart(2, "0") }));
}

/** A date and a time of day. The value is a UTC timestamp. The fields show East Africa Time. */
export function DateTimePicker({
  id,
  value,
  onChange,
  disabled,
  invalid,
  ...rest
}: DateTimePickerProps) {
  const { t } = useApp();
  const [draft, setDraft] = useState({ hour: 19, minute: 0 });
  const eat = isoToEat(value);
  const hour = eat?.hour ?? draft.hour;
  const minute = eat?.minute ?? draft.minute;
  const date = eat?.date ?? "";

  function update(next: { date?: string; hour?: number; minute?: number }) {
    const parts = { date, hour, minute, ...next };
    setDraft({ hour: parts.hour, minute: parts.minute });
    onChange(eatToIso(parts.date, parts.hour, parts.minute));
  }

  return (
    <div className="date-time">
      <div className="date-time-row">
        <DatePicker
          id={id}
          value={date}
          onChange={(next) => update({ date: next })}
          disabled={disabled}
          invalid={invalid}
          aria-describedby={rest["aria-describedby"]}
        />
        <Select
          aria-label={t("hour")}
          value={String(hour)}
          options={HOURS}
          disabled={disabled}
          onChange={(next) => update({ hour: Number(next) })}
        />
        <Select
          aria-label={t("minute")}
          value={String(minute)}
          options={minuteOptions(minute)}
          disabled={disabled}
          onChange={(next) => update({ minute: Number(next) })}
        />
      </div>
      <small className="field-hint">{t("timezoneEat")}</small>
    </div>
  );
}
