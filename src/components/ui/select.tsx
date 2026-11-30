"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { measure, placementStyle, type Placement } from "./placement";
import { useDismiss } from "./use-dismiss";

export type SelectOption = {
  value: string;
  label: string;
  group?: string;
  hint?: string;
  disabled?: boolean;
};

type SelectProps = {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  searchable?: boolean;
  size?: "md" | "sm";
  className?: string;
  "aria-describedby"?: string;
  "aria-label"?: string;
  /** Receives the trigger button, so a form library can move focus to it. */
  fieldRef?: (node: HTMLButtonElement | null) => void;
};

const PAGE_JUMP = 10;
const TYPE_AHEAD_MS = 600;

function filterOptions(options: SelectOption[], query: string): SelectOption[] {
  const text = query.trim().toLowerCase();
  return text ? options.filter((option) => option.label.toLowerCase().includes(text)) : options;
}

function firstEnabled(options: SelectOption[]): number {
  return Math.max(
    0,
    options.findIndex((option) => !option.disabled),
  );
}

function lastEnabled(options: SelectOption[]): number {
  for (let index = options.length - 1; index >= 0; index--) {
    if (!options[index].disabled) return index;
  }
  return 0;
}

function stepEnabled(options: SelectOption[], from: number, delta: number): number {
  const step = delta > 0 ? 1 : -1;
  let index = from;
  for (let remaining = Math.abs(delta); remaining > 0; remaining--) {
    let candidate = index + step;
    while (options[candidate]?.disabled) candidate += step;
    if (!options[candidate]) break;
    index = candidate;
  }
  return index;
}

function isTypingKey(event: KeyboardEvent): boolean {
  return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
}

export function Select(props: SelectProps) {
  const { value, onChange, options, searchable = false, disabled = false, size = "md" } = props;
  const { t } = useApp();
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", timer: 0 });

  const visible = useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find((option) => option.value === value);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    setQuery("");
    if (returnFocus) trigger.current?.focus();
  }, []);
  const dismiss = useCallback(() => close(false), [close]);
  useDismiss(open, dismiss, root);

  useEffect(() => {
    if (open && searchable) search.current?.focus();
  }, [open, searchable]);

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  useEffect(() => {
    if (!open) return;
    const update = (event: Event) => {
      if (event.target instanceof Node && list.current?.contains(event.target)) return;
      if (trigger.current) setPlacement(measure(trigger.current));
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  function openList() {
    if (disabled || !trigger.current) return;
    const index = options.findIndex((option) => option.value === value && !option.disabled);
    setActive(index >= 0 ? index : firstEnabled(options));
    setPlacement(measure(trigger.current));
    setOpen(true);
  }

  function choose(option: SelectOption | undefined) {
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  }

  function typeAhead(char: string) {
    window.clearTimeout(typed.current.timer);
    typed.current.text += char.toLowerCase();
    typed.current.timer = window.setTimeout(() => {
      typed.current.text = "";
    }, TYPE_AHEAD_MS);
    const text = typed.current.text;
    const index = visible.findIndex(
      (option) => !option.disabled && option.label.toLowerCase().startsWith(text),
    );
    if (index >= 0) setActive(index);
  }

  function onSearch(text: string) {
    setQuery(text);
    setActive(firstEnabled(filterOptions(options, text)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const key = event.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        openList();
      } else if (isTypingKey(event)) {
        openList();
        typeAhead(key);
      }
      return;
    }
    const navigation: Record<string, () => void> = {
      ArrowDown: () => setActive((index) => stepEnabled(visible, index, 1)),
      ArrowUp: () => setActive((index) => stepEnabled(visible, index, -1)),
      PageDown: () => setActive((index) => stepEnabled(visible, index, PAGE_JUMP)),
      PageUp: () => setActive((index) => stepEnabled(visible, index, -PAGE_JUMP)),
      Enter: () => choose(visible[active]),
      Escape: () => close(),
    };
    if (!searchable) {
      navigation.Home = () => setActive(firstEnabled(visible));
      navigation.End = () => setActive(lastEnabled(visible));
      navigation[" "] = () => choose(visible[active]);
    }
    if (navigation[key]) {
      event.preventDefault();
      navigation[key]();
    } else if (key === "Tab") close(false);
    else if (!searchable && isTypingKey(event)) typeAhead(key);
  }

  const style = placement ? placementStyle(placement) : undefined;
  const activeId = visible[active] ? `${listId}-${active}` : undefined;
  const rootClass = ["select", size === "sm" ? "sm" : "", props.className].filter(Boolean);

  return (
    <div className={rootClass.join(" ")} ref={root}>
      <button
        ref={(node) => {
          trigger.current = node;
          props.fieldRef?.(node);
        }}
        id={id}
        type="button"
        className={props.invalid ? "select-trigger invalid" : "select-trigger"}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && !searchable ? activeId : undefined}
        aria-invalid={props.invalid || undefined}
        aria-describedby={props["aria-describedby"]}
        aria-label={props["aria-label"]}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={selected ? "select-value" : "select-value placeholder"}>
          {selected?.label ?? props.placeholder ?? t("choose")}
        </span>
        <ChevronDown className="select-chevron" size={18} aria-hidden="true" />
      </button>
      {props.name && <input type="hidden" name={props.name} value={value} />}
      {open && placement && (
        <>
          <div className="select-backdrop" onClick={() => close()} />
          <div className="select-popover" style={style}>
            {searchable && (
              <div className="select-search">
                <Search size={16} aria-hidden="true" />
                <input
                  ref={search}
                  type="search"
                  value={query}
                  placeholder={t("searchOptions")}
                  aria-label={t("searchOptions")}
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  autoComplete="off"
                  onChange={(event) => onSearch(event.target.value)}
                  onKeyDown={onKeyDown}
                />
              </div>
            )}
            <ul
              ref={list}
              id={listId}
              role="listbox"
              aria-label={props["aria-label"]}
              tabIndex={-1}
            >
              {visible.length === 0 && <li className="select-empty">{t("noOptions")}</li>}
              {visible.map((option, index) => (
                <SelectItem
                  key={option.value}
                  id={`${listId}-${index}`}
                  option={option}
                  showGroup={Boolean(option.group) && option.group !== visible[index - 1]?.group}
                  selected={option.value === value}
                  active={index === active}
                  onActive={() => setActive(index)}
                  onChoose={() => choose(option)}
                />
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

type SelectItemProps = {
  id: string;
  option: SelectOption;
  showGroup: boolean;
  selected: boolean;
  active: boolean;
  onActive: () => void;
  onChoose: () => void;
};

function SelectItem({
  id,
  option,
  showGroup,
  selected,
  active,
  onActive,
  onChoose,
}: SelectItemProps) {
  return (
    <>
      {showGroup && (
        <li role="presentation" className="select-group">
          {option.group}
        </li>
      )}
      <li
        id={id}
        role="option"
        aria-selected={selected}
        aria-disabled={option.disabled || undefined}
        className={active ? "select-option active" : "select-option"}
        onMouseMove={onActive}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onChoose}
      >
        <span className="select-option-text">
          {option.label}
          {option.hint && <small>{option.hint}</small>}
        </span>
        {selected && <Check size={16} strokeWidth={2.25} aria-hidden="true" />}
      </li>
    </>
  );
}
