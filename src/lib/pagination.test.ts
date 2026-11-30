import { describe, expect, it } from "vitest";
import { clampPage, pageCount, pageRange, pageTokens } from "./pagination";

describe("pagination helpers", () => {
  it("counts pages and clamps the page", () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(61, 10)).toBe(7);
    expect(clampPage(9, 61, 10)).toBe(7);
    expect(clampPage(0, 61, 10)).toBe(1);
  });

  it("gives the range of rows on a page", () => {
    expect(pageRange(1, 0, 10)).toEqual({ from: 0, to: 0 });
    expect(pageRange(2, 25, 10)).toEqual({ from: 11, to: 20 });
    expect(pageRange(3, 25, 10)).toEqual({ from: 21, to: 25 });
  });

  it("shows every page when there are seven or fewer", () => {
    expect(pageTokens(1, 1)).toEqual([1]);
    expect(pageTokens(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("collapses long ranges around the current page", () => {
    expect(pageTokens(1, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(pageTokens(10, 20)).toEqual([1, "gap-start", 9, 10, 11, "gap-end", 20]);
    expect(pageTokens(20, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
  });
});
