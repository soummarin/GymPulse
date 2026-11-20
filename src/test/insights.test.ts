import { describe, it, expect } from "vitest";
import { getMemberInsights, MemberWithRelations } from "@/hooks/useMembers";
import { format, subDays, addDays } from "date-fns";

describe("getMemberInsights", () => {
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  const baseMember: MemberWithRelations = {
    id: "m_test_1",
    name: "Karim Test",
    age: 25,
    email: "karim@test.com",
    phone: "+213 555 00 00 00",
    gender: "male",
    fitness_goal: "Remise en forme",
    join_date: "2026-01-01",
    avatar: null,
    trainer_id: null,
    created_at: "2026-01-01T00:00:00Z",
    subscriptions: [],
    attendance: [],
    payments: [],
    weight_history: [],
  };

  it("should evaluate a highly active member with low churn risk", () => {
    // Generate 16 attendances in the last 30 days
    const recentAttendance = Array.from({ length: 16 }, (_, i) => ({
      id: `att_${i}`,
      member_id: baseMember.id,
      date: format(subDays(today, i * 1.5), "yyyy-MM-dd"),
      check_in: "09:00",
      check_out: "10:30",
    }));

    const member: MemberWithRelations = {
      ...baseMember,
      attendance: recentAttendance,
    };

    const insights = getMemberInsights(member);
    expect(insights.consistencyScore).toBeGreaterThanOrEqual(70);
    expect(insights.riskLevel).toBe("low");
    expect(insights.message).toContain("très actif");
  });

  it("should evaluate a member with few visits as high risk", () => {
    const sparseAttendance = [
      {
        id: "att_1",
        member_id: baseMember.id,
        date: format(subDays(today, 25), "yyyy-MM-dd"),
        check_in: "10:00",
        check_out: "11:00",
      },
    ];

    const member: MemberWithRelations = {
      ...baseMember,
      attendance: sparseAttendance,
    };

    const insights = getMemberInsights(member);
    expect(insights.consistencyScore).toBeLessThan(40);
    expect(insights.riskLevel).toBe("high");
    expect(insights.message).toContain("risque d'abandonner");
  });

  it("should calculate correct days remaining for an active subscription", () => {
    const expiryDate = format(addDays(today, 12), "yyyy-MM-dd");
    const member: MemberWithRelations = {
      ...baseMember,
      subscriptions: [
        {
          id: "sub_1",
          member_id: baseMember.id,
          plan: "monthly",
          start_date: format(subDays(today, 18), "yyyy-MM-dd"),
          end_date: expiryDate,
          total_sessions: null,
          used_sessions: 5,
          status: "active",
          price: 4000,
        },
      ],
    };

    const insights = getMemberInsights(member);
    expect(insights.daysRemaining).toBe(12);
  });
});
