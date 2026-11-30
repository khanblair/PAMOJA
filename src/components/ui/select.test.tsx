import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppProvider } from "@/components/shell/app-provider";
import { Select, type SelectOption } from "./select";

const OPTIONS: SelectOption[] = [
  { value: "ke", label: "Kenya", group: "East Africa" },
  { value: "tz", label: "Tanzania", group: "East Africa" },
  { value: "ug", label: "Uganda", group: "East Africa", disabled: true },
  { value: "gh", label: "Ghana", group: "West Africa" },
];

function Harness({
  onChange = () => {},
  searchable = false,
}: {
  onChange?: (v: string) => void;
  searchable?: boolean;
}) {
  const [value, setValue] = useState("");
  return (
    <AppProvider>
      <label htmlFor="country">Country</label>
      <Select
        id="country"
        value={value}
        options={OPTIONS}
        searchable={searchable}
        placeholder="Pick one"
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </AppProvider>
  );
}

const trigger = () => screen.getByRole("combobox", { name: "Country" });

describe("Select", () => {
  it("shows the placeholder and opens a listbox on click", () => {
    render(<Harness />);
    expect(trigger()).toHaveTextContent("Pick one");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(4);
    expect(screen.getByText("West Africa")).toBeInTheDocument();
  });

  it("selects with the mouse and closes", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole("option", { name: "Tanzania" }));
    expect(onChange).toHaveBeenCalledWith("tz");
    expect(trigger()).toHaveTextContent("Tanzania");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("works from the keyboard and skips disabled options", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(trigger()).toHaveAttribute("aria-activedescendant", expect.stringContaining("-3"));
    fireEvent.keyDown(trigger(), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("gh");
    expect(trigger()).toHaveFocus();
  });

  it("jumps with Home and End and jumps by typing", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    fireEvent.keyDown(trigger(), { key: "End" });
    expect(trigger()).toHaveAttribute("aria-activedescendant", expect.stringContaining("-3"));
    fireEvent.keyDown(trigger(), { key: "t" });
    fireEvent.keyDown(trigger(), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("tz");
  });

  it("closes on Escape and returns focus to the trigger", () => {
    render(<Harness />);
    fireEvent.click(trigger());
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("filters options when searchable", () => {
    render(<Harness searchable />);
    fireEvent.click(trigger());
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "gha" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No matches")).toBeInTheDocument();
  });
});
