"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { formatDate, parseIso } from "@/lib/calendar";
import { Calendar } from "./calendar";
import { measure, placementStyle, type Placement } from "./placement";
import { useDismiss } from "./use-dismiss";

type DatePickerProps = {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  className?: string;
  "aria-describedby"?: string;
  "aria-label"?: string;
  /** Receives the trigger button, so a form library can move focus to it. */
  fieldRef?: (node: HTMLButtonElement | null) => void;
};

const CALENDAR_ROOM = 380;

export function DatePicker(props: DatePickerProps) {
  const { value, onChange, disabled = false, clearable = false } = props;
  const { t, locale } = useApp();
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const panelId = `${id}-calendar`;
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }, []);
  const dismiss = useCallback(() => close(false), [close]);
  useDismiss(open, dismiss, root);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      if (trigger.current) setPlacement(measure(trigger.current, CALENDAR_ROOM));
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  function openPanel() {
    if (disabled || !trigger.current) return;
    setPlacement(measure(trigger.current, CALENDAR_ROOM));
    setOpen(true);
  }

  const text = parseIso(value) ? formatDate(value, locale) : "";
  const triggerClass = ["date-trigger", props.invalid ? "invalid" : ""].filter(Boolean).join(" ");

  return (
    <div className={["date-picker", props.className].filter(Boolean).join(" ")} ref={root}>
      <button
        ref={(node) => {
          trigger.current = node;
          props.fieldRef?.(node);
        }}
        id={id}
        type="button"
        className={triggerClass}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-describedby={props["aria-describedby"]}
        aria-label={props["aria-label"]}
        disabled={disabled}
        onClick={() => (open ? close() : openPanel())}
      >
        <span className={text ? "date-value" : "date-value placeholder"}>
          {text || props.placeholder || t("chooseDate")}
        </span>
        <CalendarDays size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {props.name && <input type="hidden" name={props.name} value={value} />}
      {open && placement && (
        <>
          <div className="select-backdrop" onClick={() => close()} />
          <div
            id={panelId}
            className="date-popover"
            role="dialog"
            aria-label={t("calendar")}
            style={placementStyle(placement)}
          >
            <Calendar
              value={value}
              min={props.min}
              max={props.max}
              clearable={clearable && Boolean(value)}
              onSelect={(iso) => {
                onChange(iso);
                close();
              }}
              onClear={() => {
                onChange("");
                close();
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
