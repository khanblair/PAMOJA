"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { useDismiss } from "./use-dismiss";

type MenuItem = {
  id: string;
  label: string;
  icon?: LucideIcon;
  checked: boolean;
  onSelect: () => void;
};

type MenuProps = { label: string; icon: LucideIcon; items: MenuItem[] };

/** An icon button that opens a menu of mutually exclusive choices. */
export function Menu({ label, icon: TriggerIcon, items }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const entries = useRef<Array<HTMLButtonElement | null>>([]);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }, []);
  const dismiss = useCallback(() => close(false), [close]);
  useDismiss(open, dismiss, root);

  useEffect(() => {
    if (!open) return;
    const checked = items.findIndex((item) => item.checked);
    entries.current[Math.max(0, checked)]?.focus();
    // Focus moves once when the menu opens, not when the items change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function moveFocus(from: number, delta: number) {
    const next = (from + delta + items.length) % items.length;
    entries.current[next]?.focus();
  }

  function onItemKeyDown(event: KeyboardEvent, index: number) {
    const moves: Record<string, () => void> = {
      ArrowDown: () => moveFocus(index, 1),
      ArrowUp: () => moveFocus(index, -1),
      Home: () => entries.current[0]?.focus(),
      End: () => entries.current[items.length - 1]?.focus(),
      Escape: () => close(),
    };
    if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]();
    } else if (event.key === "Tab") close(false);
  }

  return (
    <div className="menu" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="icon-button bordered"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <TriggerIcon size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="menu-popover" role="menu" aria-label={label}>
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                entries.current[index] = node;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={item.checked}
              tabIndex={-1}
              className="menu-item"
              onKeyDown={(event) => onItemKeyDown(event, index)}
              onClick={() => {
                item.onSelect();
                close();
              }}
            >
              {item.icon && <item.icon size={18} strokeWidth={1.75} aria-hidden="true" />}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
