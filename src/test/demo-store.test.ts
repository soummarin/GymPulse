import { describe, it, expect, beforeEach } from "vitest";
import {
  resetDemoDatabase,
  demoGetMembers,
  demoAddMember,
  demoAddSubscription,
  demoCheckIn,
  demoGetPayments,
  demoGetDashboardStats,
} from "@/lib/demo-store";

describe("Demo Store end-to-end CRUD", () => {
  beforeEach(() => {
    localStorage.clear();
    resetDemoDatabase();
  });

  it("initializes realistic seed members and dashboard stats", () => {
    const members = demoGetMembers();
    expect(members.length).toBe(8);
    const stats = demoGetDashboardStats();
    expect(stats.totalMembers).toBe(8);
    expect(stats.activeMembers).toBeGreaterThan(0);
    expect(stats.totalRevenue).toBeGreaterThan(0);
  });

  it("creates a member, adds subscription + payment, and increments check-in", () => {
    const created = demoAddMember({
      name: "Bilal Test",
      email: "bilal@test.dz",
      phone: "+213 555 01 02 03",
      age: 24,
      gender: "male",
      fitness_goal: "Prise de masse",
      join_date: "2026-12-01",
      trainer_id: "t1",
    });

    const paymentsBefore = demoGetPayments().length;
    demoAddSubscription({
      member_id: created.id,
      plan: "monthly",
      start_date: "2026-12-01",
      end_date: "2027-01-01",
      total_sessions: 12,
      price: 4000,
      status: "active",
      record_payment: true,
      payment_method: "cash",
    });

    expect(demoGetPayments().length).toBe(paymentsBefore + 1);
    demoCheckIn(created.id);

    const updatedMember = demoGetMembers().find(m => m.id === created.id);
    expect(updatedMember?.attendance.length).toBe(1);
    expect(updatedMember?.subscriptions[0]?.used_sessions).toBe(1);
  });
});
