import { addMonths, addYears, format } from "date-fns";

export type SubscriptionPlan = "monthly" | "3-months" | "6-months" | "yearly";
export type SubscriptionStatus = "active" | "expiring" | "expired";

export const PLAN_LABELS: Record<SubscriptionPlan, string> = {
  monthly: "Mensuel",
  "3-months": "3 Mois",
  "6-months": "6 Mois",
  yearly: "Annuel",
};

export const PLAN_PRICES: Record<SubscriptionPlan, number> = {
  monthly: 4000,
  "3-months": 10000,
  "6-months": 18000,
  yearly: 30000,
};

/** Calculate subscription end date (YYYY-MM-DD) from start date and plan. */
export function calculateSubscriptionEndDate(startDate: string, plan: SubscriptionPlan): string {
  const sDate = new Date(startDate);
  if (isNaN(sDate.getTime())) return startDate;
  if (plan === "monthly") return format(addMonths(sDate, 1), "yyyy-MM-dd");
  if (plan === "3-months") return format(addMonths(sDate, 3), "yyyy-MM-dd");
  if (plan === "6-months") return format(addMonths(sDate, 6), "yyyy-MM-dd");
  if (plan === "yearly") return format(addYears(sDate, 1), "yyyy-MM-dd");
  return startDate;
}

/** Compute live status from end_date and optional session cap. */
export function getEffectiveSubscriptionStatus(sub: {
  end_date: string;
  total_sessions?: number | null;
  used_sessions?: number | null;
}): SubscriptionStatus {
  if (sub.total_sessions && (sub.used_sessions ?? 0) >= sub.total_sessions) {
    return "expired";
  }
  const end = new Date(sub.end_date);
  const diffDays = Math.ceil((end.getTime() - Date.now()) / 86400000);
  if (diffDays <= 0) return "expired";
  if (diffDays <= 5) return "expiring";
  return "active";
}

/** Pick the most recent / relevant subscription from a member's list. */
export function getLatestSubscription<T extends { end_date: string; start_date: string }>(
  subscriptions?: T[] | null
): T | undefined {
  if (!subscriptions || subscriptions.length === 0) return undefined;
  return [...subscriptions].sort((a, b) => b.end_date.localeCompare(a.end_date))[0];
}
