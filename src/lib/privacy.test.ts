import { describe, expect, it } from "vitest";
import { makeCsv, maskPhone, normalizeTicket, purgeDate } from "./privacy";

describe("privacy helpers", () => {
  it("normalizes a ticket and masks a phone", () => {
    expect(normalizeTicket(" pmj _ ke-01! ")).toBe("PMJKE-01");
    expect(maskPhone("+256700000001", "256")).toBe("+256 7** *** 001");
  });

  it("neutralizes spreadsheet formulas and quotes CSV cells", () => {
    const csv = makeCsv([['=HYPERLINK("x")', "+256700000001", "\t@cmd", "A,B"]]);
    expect(csv).toContain("'=");
    expect(csv).toContain("'+256700000001");
    expect(csv).toContain("'\t@cmd");
    expect(csv).toContain('"A,B"');
  });

  it("calculates retention in UTC", () => {
    expect(purgeDate("2027-07-17")).toBe("2027-08-16");
  });
});
