import { describe, it, expect } from "vitest";
import { formatDZD } from "@/lib/mock-data";

describe("formatDZD helper", () => {
  it("formats Algerian Dinar amounts with currency suffix", () => {
    const formatted = formatDZD(4000);
    expect(formatted).toContain("DA");
    // Should contain 4 and 000
    expect(formatted.replace(/\s/g, "")).toContain("4000DA");
  });

  it("handles zero and large numbers correctly", () => {
    expect(formatDZD(0)).toContain("0");
    const large = formatDZD(100000);
    expect(large.replace(/\s/g, "")).toContain("100000DA");
  });
});
