import { describe, it, expect } from "vitest";
import { format, addMonths, addYears } from "date-fns";

describe("Subscription period calculations", () => {
  const startDate = "2026-01-01";

  it("calculates 1 month renewal correctly", () => {
    const sDate = new Date(startDate);
    const endDate = format(addMonths(sDate, 1), "yyyy-MM-dd");
    expect(endDate).toBe("2026-02-01");
  });

  it("calculates 3 months renewal correctly", () => {
    const sDate = new Date(startDate);
    const endDate = format(addMonths(sDate, 3), "yyyy-MM-dd");
    expect(endDate).toBe("2026-04-01");
  });

  it("calculates 6 months renewal correctly", () => {
    const sDate = new Date(startDate);
    const endDate = format(addMonths(sDate, 6), "yyyy-MM-dd");
    expect(endDate).toBe("2026-07-01");
  });

  it("calculates 1 year renewal correctly", () => {
    const sDate = new Date(startDate);
    const endDate = format(addYears(sDate, 1), "yyyy-MM-dd");
    expect(endDate).toBe("2027-01-01");
  });
});
