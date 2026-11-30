import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  clampIso,
  eatToIso,
  formatDate,
  isoToEat,
  monthGrid,
  parseIso,
  weekdayNames,
} from "./calendar";

describe("calendar helpers", () => {
  it("accepts only real dates", () => {
    expect(parseIso("2027-06-20")).toEqual({ year: 2027, month: 6, day: 20 });
    expect(parseIso("2027-02-29")).toBeNull();
    expect(parseIso("2028-02-29")).not.toBeNull();
    expect(parseIso("2027-13-01")).toBeNull();
    expect(parseIso("20 June 2027")).toBeNull();
  });

  it("moves by days and months", () => {
    expect(addDays("2027-06-30", 1)).toBe("2027-07-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2027-12-15", 1)).toBe("2028-01-15");
    expect(addMonths("2027-01-15", -13)).toBe("2025-12-15");
  });

  it("clamps to a range", () => {
    expect(clampIso("2027-06-01", "2027-06-10", "2027-06-20")).toBe("2027-06-10");
    expect(clampIso("2027-07-01", "2027-06-10", "2027-06-20")).toBe("2027-06-20");
    expect(clampIso("2027-06-15")).toBe("2027-06-15");
  });

  it("builds a month grid that starts on Monday", () => {
    const grid = monthGrid(2027, 6, 1);
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid[0].findIndex(Boolean)).toBe(1);
    expect(grid.flat().filter(Boolean)).toHaveLength(30);
    expect(grid.at(-1)?.at(-1)).toBeNull();
  });

  it("names the weekdays in the chosen language", () => {
    expect(weekdayNames("en", "short", 1)[0]).toBe("Mon");
    expect(weekdayNames("sw", "short", 1)).toHaveLength(7);
    expect(formatDate("2027-06-20", "en")).toBe("20 Jun 2027");
    expect(formatDate("nonsense", "en")).toBe("");
  });

  it("converts between UTC timestamps and East Africa Time", () => {
    expect(isoToEat("2027-06-19T16:00:00.000Z")).toEqual({
      date: "2027-06-19",
      hour: 19,
      minute: 0,
    });
    expect(isoToEat("2027-06-19T22:30:00.000Z")).toEqual({
      date: "2027-06-20",
      hour: 1,
      minute: 30,
    });
    expect(eatToIso("2027-06-19", 19, 0)).toBe("2027-06-19T16:00:00.000Z");
    expect(eatToIso("2027-06-20", 1, 30)).toBe("2027-06-19T22:30:00.000Z");
    expect(eatToIso("", 1, 30)).toBe("");
  });

  it("does not move a kickoff when it is read and written back", () => {
    const original = "2027-06-19T16:00:00.000Z";
    const parts = isoToEat(original)!;
    expect(eatToIso(parts.date, parts.hour, parts.minute)).toBe(original);
  });
});
