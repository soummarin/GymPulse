import { describe, it, expect } from "vitest";
import { format, addDays, subDays } from "date-fns";
import {
  calculateSubscriptionEndDate,
  getEffectiveSubscriptionStatus,
  getLatestSubscription,
} from "@/lib/subscription-utils";

describe("Subscription period & status utilities", () => {
  const startDate = "2026-01-01";

  it("calculates 1 month renewal correctly", () => {
    expect(calculateSubscriptionEndDate(startDate, "monthly")).toBe("2026-02-01");
  });

  it("calculates 3 months renewal correctly", () => {
    expect(calculateSubscriptionEndDate(startDate, "3-months")).toBe("2026-04-01");
  });

  it("calculates 6 months renewal correctly", () => {
    expect(calculateSubscriptionEndDate(startDate, "6-months")).toBe("2026-07-01");
  });

  it("calculates 1 year renewal correctly", () => {
    expect(calculateSubscriptionEndDate(startDate, "yearly")).toBe("2027-01-01");
  });

  it("computes effective live status based on expiration date and session cap", () => {
    const today = new Date();
    expect(
      getEffectiveSubscriptionStatus({ end_date: format(addDays(today, 20), "yyyy-MM-dd") })
    ).toBe("active");
    expect(
      getEffectiveSubscriptionStatus({ end_date: format(addDays(today, 3), "yyyy-MM-dd") })
    ).toBe("expiring");
    expect(
      getEffectiveSubscriptionStatus({ end_date: format(subDays(today, 1), "yyyy-MM-dd") })
    ).toBe("expired");
    expect(
      getEffectiveSubscriptionStatus({
        end_date: format(addDays(today, 20), "yyyy-MM-dd"),
        total_sessions: 12,
        used_sessions: 12,
      })
    ).toBe("expired");
  });

  it("selects the latest subscription by end_date", () => {
    const latest = getLatestSubscription([
      { id: "old", start_date: "2025-01-01", end_date: "2025-02-01" },
      { id: "new", start_date: "2026-01-01", end_date: "2026-07-01" },
    ]);
    expect(latest?.id).toBe("new");
  });
});
