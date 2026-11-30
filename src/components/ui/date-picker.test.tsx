import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppProvider } from "@/components/shell/app-provider";
import { DateTimePicker } from "./date-time-picker";
import { DatePicker } from "./date-picker";

function Harness({
  initial = "2027-06-20",
  onChange = () => {},
  min,
  max,
  clearable,
}: {
  initial?: string;
  onChange?: (v: string) => void;
  min?: string;
  max?: string;
  clearable?: boolean;
}) {
  const [value, setValue] = useState(initial);
  return (
    <AppProvider>
      <label htmlFor="when">Match date</label>
      <DatePicker
        id="when"
        value={value}
        min={min}
        max={max}
        clearable={clearable}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </AppProvider>
  );
}

const trigger = () => screen.getByRole("button", { name: /Match date/ });

describe("DatePicker", () => {
  it("shows the chosen date in a readable form", () => {
    render(<Harness />);
    expect(trigger()).toHaveTextContent("20 Jun 2027");
  });

  it("opens a calendar with focus on the chosen day", () => {
    render(<Harness />);
    fireEvent.click(trigger());
    expect(screen.getByRole("dialog", { name: "Calendar" })).toBeInTheDocument();
    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      expect.stringContaining("20 June 2027"),
    );
  });

  it("moves by arrow keys and selects with Enter", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(trigger());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      expect.stringContaining("21 June 2027"),
    );
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      expect.stringContaining("28 June 2027"),
    );
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      expect.stringContaining("28 July 2027"),
    );
    fireEvent.click(document.activeElement!);
    expect(onChange).toHaveBeenCalledWith("2027-07-28");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("keeps focus on the month buttons when they are clicked", () => {
    render(<Harness />);
    fireEvent.click(trigger());
    const next = screen.getByRole("button", { name: "Next month" });
    next.focus();
    fireEvent.click(next);
    expect(screen.getByRole("heading", { name: "July 2027" })).toBeInTheDocument();
    expect(next).toHaveFocus();
  });

  it("disables days outside the range", () => {
    render(<Harness min="2027-06-18" max="2027-06-22" />);
    fireEvent.click(trigger());
    expect(screen.getByRole("button", { name: /17 June 2027/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /19 June 2027/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /23 June 2027/ })).toBeDisabled();
  });

  it("closes on Escape and can clear the value", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} clearable />);
    fireEvent.click(trigger());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(trigger()).toHaveTextContent("Choose a date");
  });
});

describe("DateTimePicker", () => {
  it("shows East Africa Time and keeps the stored UTC value", () => {
    const onChange = vi.fn();
    render(
      <AppProvider>
        <DateTimePicker id="kickoff" value="2027-06-19T16:00:00.000Z" onChange={onChange} />
      </AppProvider>,
    );
    expect(screen.getByText("East Africa Time (EAT)")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Hour" })).toHaveTextContent("19");
    fireEvent.click(screen.getByRole("combobox", { name: "Hour" }));
    fireEvent.click(screen.getByRole("option", { name: "20" }));
    expect(onChange).toHaveBeenCalledWith("2027-06-19T17:00:00.000Z");
  });
});
