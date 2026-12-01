import { format, subDays, subMonths, addDays } from "date-fns";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type {
  AttendanceRow,
  MemberRow,
  MemberWithRelations,
  NewMember,
  PaymentRow,
  SubscriptionRow,
  WeightRow,
} from "@/hooks/useMembers";
import type { NewSubscriptionData, SubscriptionWithMember } from "@/hooks/useSubscriptions";
import type { AttendanceWithMember } from "@/hooks/useAttendance";
import type { NewPayment, PaymentWithMember } from "@/hooks/usePayments";
import type { NewTrainer, TrainerRow } from "@/hooks/useTrainers";
import type { NotificationRow } from "@/hooks/useNotifications";
import { getEffectiveSubscriptionStatus } from "@/lib/subscription-utils";

const DEMO_MODE_KEY = "gympulse_demo_mode";
const DEMO_DB_KEY = "gympulse_demo_db_v1";

export interface DemoDatabase {
  trainers: TrainerRow[];
  members: MemberRow[];
  subscriptions: SubscriptionRow[];
  attendance: AttendanceRow[];
  payments: PaymentRow[];
  weight_history: WeightRow[];
  notifications: NotificationRow[];
}

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  if (!isSupabaseConfigured) return true;
  return localStorage.getItem(DEMO_MODE_KEY) === "true";
}

export function enableDemoMode(): void {
  localStorage.setItem(DEMO_MODE_KEY, "true");
  ensureDemoDb();
}

export function disableDemoMode(): void {
  localStorage.removeItem(DEMO_MODE_KEY);
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildInitialDemoDb(): DemoDatabase {
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");
  const nowIso = today.toISOString();

  const trainers: TrainerRow[] = [
    { id: "t1", name: "Karim Benali", specialization: "Musculation & Force", phone: "+213 555 12 34 56", email: "karim.coach@gympulse.dz", avatar: null, created_at: nowIso },
    { id: "t2", name: "Amina Hadj", specialization: "Yoga & Pilates", phone: "+213 555 23 45 67", email: "amina.coach@gympulse.dz", avatar: null, created_at: nowIso },
    { id: "t3", name: "Yacine Mebarki", specialization: "HIIT & Spinning", phone: "+213 555 34 56 78", email: "yacine.coach@gympulse.dz", avatar: null, created_at: nowIso },
    { id: "t4", name: "Sarah Lahlou", specialization: "Cross-Training & Cardio", phone: "+213 555 45 67 89", email: "sarah.coach@gympulse.dz", avatar: null, created_at: nowIso },
  ];

  const members: MemberRow[] = [
    { id: "m1", name: "Yassine Boualem", age: 26, phone: "+213 550 11 22 33", email: "yassine.boualem@gmail.com", gender: "male", fitness_goal: "Prise de masse", join_date: format(subMonths(today, 5), "yyyy-MM-dd"), avatar: null, trainer_id: "t1", created_at: nowIso },
    { id: "m2", name: "Inas Soummar", age: 23, phone: "+213 551 22 33 44", email: "inas.soummar@gmail.com", gender: "female", fitness_goal: "Remise en forme", join_date: format(subMonths(today, 4), "yyyy-MM-dd"), avatar: null, trainer_id: "t2", created_at: nowIso },
    { id: "m3", name: "Sofiane Amrani", age: 31, phone: "+213 552 33 44 55", email: "sofiane.amrani@gmail.com", gender: "male", fitness_goal: "Perte de poids", join_date: format(subMonths(today, 3), "yyyy-MM-dd"), avatar: null, trainer_id: "t3", created_at: nowIso },
    { id: "m4", name: "Lina Cherif", age: 28, phone: "+213 553 44 55 66", email: "lina.cherif@gmail.com", gender: "female", fitness_goal: "Souplesse", join_date: format(subMonths(today, 3), "yyyy-MM-dd"), avatar: null, trainer_id: "t2", created_at: nowIso },
    { id: "m5", name: "Mehdi Belkacem", age: 35, phone: "+213 554 55 66 77", email: "mehdi.belkacem@gmail.com", gender: "male", fitness_goal: "Prise de masse", join_date: format(subMonths(today, 2), "yyyy-MM-dd"), avatar: null, trainer_id: "t1", created_at: nowIso },
    { id: "m6", name: "Nadia Zerrouki", age: 25, phone: "+213 556 66 77 88", email: "nadia.zerrouki@gmail.com", gender: "female", fitness_goal: "Remise en forme", join_date: format(subMonths(today, 2), "yyyy-MM-dd"), avatar: null, trainer_id: "t4", created_at: nowIso },
    { id: "m7", name: "Walid Mansouri", age: 29, phone: "+213 557 77 88 99", email: "walid.mansouri@gmail.com", gender: "male", fitness_goal: "Perte de poids", join_date: format(subMonths(today, 1), "yyyy-MM-dd"), avatar: null, trainer_id: "t3", created_at: nowIso },
    { id: "m8", name: "Sara Khelifi", age: 27, phone: "+213 558 88 99 00", email: "sara.khelifi@gmail.com", gender: "female", fitness_goal: "Tonification", join_date: format(subDays(today, 12), "yyyy-MM-dd"), avatar: null, trainer_id: "t4", created_at: nowIso },
  ];

  const subscriptions: SubscriptionRow[] = [
    { id: "s1", member_id: "m1", plan: "3-months", start_date: format(subMonths(today, 1), "yyyy-MM-dd"), end_date: format(addDays(today, 60), "yyyy-MM-dd"), total_sessions: 36, used_sessions: 14, status: "active", price: 10000 },
    { id: "s2", member_id: "m2", plan: "monthly", start_date: format(subDays(today, 12), "yyyy-MM-dd"), end_date: format(addDays(today, 18), "yyyy-MM-dd"), total_sessions: null, used_sessions: 9, status: "active", price: 4000 },
    { id: "s3", member_id: "m3", plan: "monthly", start_date: format(subDays(today, 27), "yyyy-MM-dd"), end_date: format(addDays(today, 3), "yyyy-MM-dd"), total_sessions: 12, used_sessions: 10, status: "expiring", price: 4000 },
    { id: "s4", member_id: "m4", plan: "6-months", start_date: format(subMonths(today, 2), "yyyy-MM-dd"), end_date: format(addDays(today, 120), "yyyy-MM-dd"), total_sessions: null, used_sessions: 22, status: "active", price: 18000 },
    { id: "s5", member_id: "m5", plan: "yearly", start_date: format(subMonths(today, 4), "yyyy-MM-dd"), end_date: format(addDays(today, 240), "yyyy-MM-dd"), total_sessions: null, used_sessions: 52, status: "active", price: 30000 },
    { id: "s6", member_id: "m6", plan: "monthly", start_date: format(subDays(today, 34), "yyyy-MM-dd"), end_date: format(subDays(today, 4), "yyyy-MM-dd"), total_sessions: 12, used_sessions: 12, status: "expired", price: 4000 },
    { id: "s7", member_id: "m7", plan: "3-months", start_date: format(subDays(today, 10), "yyyy-MM-dd"), end_date: format(addDays(today, 80), "yyyy-MM-dd"), total_sessions: 36, used_sessions: 5, status: "active", price: 10000 },
    { id: "s8", member_id: "m8", plan: "6-months", start_date: format(subDays(today, 12), "yyyy-MM-dd"), end_date: format(addDays(today, 168), "yyyy-MM-dd"), total_sessions: null, used_sessions: 8, status: "active", price: 18000 },
  ];

  // Payments spread across the last 6 months for rich dashboard charts
  const payments: PaymentRow[] = [
    { id: "p1", member_id: "m5", date: format(subMonths(today, 5), "yyyy-MM-dd"), amount: 30000, method: "card", description: "Abonnement Annuel" },
    { id: "p2", member_id: "m1", date: format(subMonths(today, 4), "yyyy-MM-dd"), amount: 10000, method: "cash", description: "Abonnement 3 Mois" },
    { id: "p3", member_id: "m2", date: format(subMonths(today, 3), "yyyy-MM-dd"), amount: 18000, method: "card", description: "Abonnement 6 Mois" },
    { id: "p4", member_id: "m4", date: format(subMonths(today, 2), "yyyy-MM-dd"), amount: 18000, method: "card", description: "Abonnement 6 Mois" },
    { id: "p5", member_id: "m6", date: format(subMonths(today, 1), "yyyy-MM-dd"), amount: 4000, method: "cash", description: "Abonnement Mensuel" },
    { id: "p6", member_id: "m1", date: format(subMonths(today, 1), "yyyy-MM-dd"), amount: 10000, method: "card", description: "Renouvellement 3 Mois" },
    { id: "p7", member_id: "m3", date: format(subDays(today, 27), "yyyy-MM-dd"), amount: 4000, method: "cash", description: "Abonnement Mensuel" },
    { id: "p8", member_id: "m2", date: format(subDays(today, 12), "yyyy-MM-dd"), amount: 4000, method: "cash", description: "Abonnement Mensuel" },
    { id: "p9", member_id: "m8", date: format(subDays(today, 12), "yyyy-MM-dd"), amount: 18000, method: "card", description: "Abonnement 6 Mois" },
    { id: "p10", member_id: "m7", date: format(subDays(today, 10), "yyyy-MM-dd"), amount: 10000, method: "cash", description: "Abonnement 3 Mois" },
  ];

  // Realistic attendance across past 35 days + today
  const attendance: AttendanceRow[] = [
    { id: "a_today_1", member_id: "m1", date: todayStr, check_in: "08:15", check_out: "09:45" },
    { id: "a_today_2", member_id: "m2", date: todayStr, check_in: "10:30", check_out: "11:50" },
    { id: "a_today_3", member_id: "m4", date: todayStr, check_in: "12:10", check_out: "13:20" },
    { id: "a_today_4", member_id: "m5", date: todayStr, check_in: "17:00", check_out: "18:40" },
  ];

  // High activity for m1, m2, m4, m5, m8; moderate for m3, m7; low for m6
  const activeFrequencies: Record<string, number> = {
    m1: 1, m2: 1, m3: 3, m4: 2, m5: 1, m6: 14, m7: 3, m8: 2,
  };
  for (let dayOffset = 1; dayOffset <= 35; dayOffset++) {
    const dateStr = format(subDays(today, dayOffset), "yyyy-MM-dd");
    members.forEach((m, idx) => {
      const freq = activeFrequencies[m.id] ?? 3;
      if ((dayOffset + idx) % freq === 0) {
        attendance.push({
          id: `a_${m.id}_${dayOffset}`,
          member_id: m.id,
          date: dateStr,
          check_in: `${8 + (idx % 7)}:15`,
          check_out: `${10 + (idx % 7)}:00`,
        });
      }
    });
  }

  const weight_history: WeightRow[] = [
    { id: "w1", member_id: "m1", date: format(subMonths(today, 3), "yyyy-MM-dd"), weight: 74.0 },
    { id: "w2", member_id: "m1", date: format(subMonths(today, 2), "yyyy-MM-dd"), weight: 75.2 },
    { id: "w3", member_id: "m1", date: format(subMonths(today, 1), "yyyy-MM-dd"), weight: 76.5 },
    { id: "w4", member_id: "m1", date: todayStr, weight: 77.8 },

    { id: "w5", member_id: "m2", date: format(subMonths(today, 2), "yyyy-MM-dd"), weight: 64.0 },
    { id: "w6", member_id: "m2", date: format(subMonths(today, 1), "yyyy-MM-dd"), weight: 62.5 },
    { id: "w7", member_id: "m2", date: todayStr, weight: 61.2 },

    { id: "w8", member_id: "m3", date: format(subMonths(today, 3), "yyyy-MM-dd"), weight: 92.0 },
    { id: "w9", member_id: "m3", date: format(subMonths(today, 1), "yyyy-MM-dd"), weight: 88.5 },
    { id: "w10", member_id: "m3", date: todayStr, weight: 85.4 },
  ];

  const notifications: NotificationRow[] = [
    { id: "n1", type: "warning", message: "L'abonnement de Sofiane Amrani expire dans 3 jours.", date: todayStr, read: false, created_at: nowIso },
    { id: "n2", type: "danger", message: "L'abonnement de Nadia Zerrouki a expiré il y a 4 jours.", date: format(subDays(today, 1), "yyyy-MM-dd"), read: false, created_at: nowIso },
    { id: "n3", type: "info", message: "Nadia Zerrouki n'est pas venue depuis plus de 2 semaines (risque d'abandon).", date: format(subDays(today, 2), "yyyy-MM-dd"), read: false, created_at: nowIso },
    { id: "n4", type: "info", message: "Nouveau planning des cours collectifs de la semaine mis à jour.", date: format(subDays(today, 4), "yyyy-MM-dd"), read: true, created_at: nowIso },
  ];

  return { trainers, members, subscriptions, attendance, payments, weight_history, notifications };
}

function ensureDemoDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoDatabase;
    }
  } catch {
    // Corrupted localStorage: regenerate fresh demo data
  }
  const initial = buildInitialDemoDb();
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(initial));
  return initial;
}

function saveDemoDb(db: DemoDatabase): void {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
}

export function resetDemoDatabase(): void {
  const fresh = buildInitialDemoDb();
  saveDemoDb(fresh);
}

// --- Members ---
export function demoGetMembers(): MemberWithRelations[] {
  const db = ensureDemoDb();
  return db.members.map(m => ({
    ...m,
    subscriptions: db.subscriptions.filter(s => s.member_id === m.id),
    attendance: db.attendance.filter(a => a.member_id === m.id),
    payments: db.payments.filter(p => p.member_id === m.id),
    weight_history: db.weight_history
      .filter(w => w.member_id === m.id)
      .sort((a, b) => a.date.localeCompare(b.date)),
  }));
}

export function demoGetMember(id: string): MemberWithRelations | null {
  return demoGetMembers().find(m => m.id === id) ?? null;
}

export function demoAddMember(input: NewMember): MemberRow {
  const db = ensureDemoDb();
  const created: MemberRow = {
    id: makeId("m"),
    name: input.name,
    age: input.age,
    phone: input.phone,
    email: input.email,
    gender: input.gender,
    fitness_goal: input.fitness_goal,
    join_date: input.join_date,
    avatar: null,
    trainer_id: input.trainer_id || null,
    created_at: new Date().toISOString(),
  };
  db.members = [created, ...db.members];
  saveDemoDb(db);
  return created;
}

export function demoUpdateMember(id: string, patch: Partial<NewMember>): void {
  const db = ensureDemoDb();
  db.members = db.members.map(m => (m.id === id ? { ...m, ...patch } : m));
  saveDemoDb(db);
}

export function demoDeleteMember(id: string): void {
  const db = ensureDemoDb();
  db.members = db.members.filter(m => m.id !== id);
  db.subscriptions = db.subscriptions.filter(s => s.member_id !== id);
  db.attendance = db.attendance.filter(a => a.member_id !== id);
  db.payments = db.payments.filter(p => p.member_id !== id);
  db.weight_history = db.weight_history.filter(w => w.member_id !== id);
  saveDemoDb(db);
}

export function demoAddWeightEntry(memberId: string, weight: number, date: string): void {
  const db = ensureDemoDb();
  db.weight_history.push({ id: makeId("w"), member_id: memberId, weight, date });
  saveDemoDb(db);
}

// --- Subscriptions ---
export function demoGetSubscriptions(): SubscriptionWithMember[] {
  const db = ensureDemoDb();
  return [...db.subscriptions]
    .reverse()
    .map(sub => {
      const m = db.members.find(mem => mem.id === sub.member_id);
      return {
        ...sub,
        members: m ? { name: m.name, email: m.email } : null,
      };
    });
}

export function demoAddSubscription(sub: NewSubscriptionData): SubscriptionRow {
  const db = ensureDemoDb();
  const created: SubscriptionRow = {
    id: makeId("s"),
    member_id: sub.member_id,
    plan: sub.plan,
    start_date: sub.start_date,
    end_date: sub.end_date,
    total_sessions: sub.total_sessions,
    used_sessions: 0,
    status: sub.status,
    price: sub.price,
  };
  db.subscriptions.push(created);

  if (sub.record_payment !== false) {
    const planDescriptions: Record<string, string> = {
      monthly: "Abonnement Mensuel",
      "3-months": "Abonnement Trimestriel (3 mois)",
      "6-months": "Abonnement Semestriel (6 mois)",
      yearly: "Abonnement Annuel",
    };
    db.payments.unshift({
      id: makeId("p"),
      member_id: sub.member_id,
      date: sub.start_date,
      amount: sub.price,
      method: sub.payment_method || "cash",
      description: planDescriptions[sub.plan] || "Souscription abonnement",
    });
  }

  saveDemoDb(db);
  return created;
}

export function demoDeleteSubscription(id: string): void {
  const db = ensureDemoDb();
  db.subscriptions = db.subscriptions.filter(s => s.id !== id);
  saveDemoDb(db);
}

// --- Attendance ---
export function demoGetAttendance(dateFilter?: string): AttendanceWithMember[] {
  const db = ensureDemoDb();
  return db.attendance
    .filter(a => (!dateFilter ? true : a.date === dateFilter))
    .sort((a, b) => b.date.localeCompare(a.date) || b.check_in.localeCompare(a.check_in))
    .slice(0, 100)
    .map(a => {
      const m = db.members.find(mem => mem.id === a.member_id);
      return { ...a, members: m ? { name: m.name } : null };
    });
}

export function demoCheckIn(memberId: string): void {
  const db = ensureDemoDb();
  const today = format(new Date(), "yyyy-MM-dd");
  const now = format(new Date(), "HH:mm");
  db.attendance.unshift({
    id: makeId("a"),
    member_id: memberId,
    date: today,
    check_in: now,
    check_out: null,
  });

  const targetSub = [...db.subscriptions]
    .reverse()
    .find(s => s.member_id === memberId && getEffectiveSubscriptionStatus(s) !== "expired");
  if (targetSub) {
    targetSub.used_sessions = (targetSub.used_sessions || 0) + 1;
  }
  saveDemoDb(db);
}

// --- Payments ---
export function demoGetPayments(): PaymentWithMember[] {
  const db = ensureDemoDb();
  return [...db.payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(p => {
      const m = db.members.find(mem => mem.id === p.member_id);
      return { ...p, members: m ? { name: m.name } : null };
    });
}

export function demoAddPayment(payment: NewPayment): void {
  const db = ensureDemoDb();
  db.payments.unshift({ id: makeId("p"), ...payment });
  saveDemoDb(db);
}

export function demoDeletePayment(id: string): void {
  const db = ensureDemoDb();
  db.payments = db.payments.filter(p => p.id !== id);
  saveDemoDb(db);
}

// --- Trainers ---
export function demoGetTrainers(): TrainerRow[] {
  const db = ensureDemoDb();
  return [...db.trainers].sort((a, b) => a.name.localeCompare(b.name));
}

export function demoAddTrainer(trainer: NewTrainer): void {
  const db = ensureDemoDb();
  db.trainers.push({
    id: makeId("t"),
    name: trainer.name,
    specialization: trainer.specialization,
    phone: trainer.phone,
    email: trainer.email,
    avatar: trainer.avatar ?? null,
    created_at: new Date().toISOString(),
  });
  saveDemoDb(db);
}

export function demoUpdateTrainer(id: string, patch: Partial<NewTrainer>): void {
  const db = ensureDemoDb();
  db.trainers = db.trainers.map(t => (t.id === id ? { ...t, ...patch } : t));
  saveDemoDb(db);
}

export function demoDeleteTrainer(id: string): void {
  const db = ensureDemoDb();
  db.trainers = db.trainers.filter(t => t.id !== id);
  db.members = db.members.map(m => (m.trainer_id === id ? { ...m, trainer_id: null } : m));
  saveDemoDb(db);
}

// --- Notifications ---
export function demoGetNotifications(): NotificationRow[] {
  const db = ensureDemoDb();
  return [...db.notifications].sort((a, b) => b.date.localeCompare(a.date));
}

export function demoMarkNotificationRead(id: string): void {
  const db = ensureDemoDb();
  db.notifications = db.notifications.map(n => (n.id === id ? { ...n, read: true } : n));
  saveDemoDb(db);
}

export function demoMarkAllRead(): void {
  const db = ensureDemoDb();
  db.notifications = db.notifications.map(n => ({ ...n, read: true }));
  saveDemoDb(db);
}

// --- Dashboard Stats ---
export function demoGetDashboardStats() {
  const members = demoGetMembers();
  const notifications = demoGetNotifications().slice(0, 5);

  const activeMembers = members.filter(m =>
    m.subscriptions?.some(s => {
      const eff = getEffectiveSubscriptionStatus(s);
      return eff === "active" || eff === "expiring";
    })
  );

  const totalRevenue = members.reduce((sum, m) => {
    return sum + (m.payments || []).reduce((s, p) => s + Number(p.amount), 0);
  }, 0);

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayAttendance = members.filter(m =>
    m.attendance?.some(a => a.date === todayStr)
  ).length;

  const revenueData: { month: string; revenue: number }[] = [];
  const memberGrowthData: { month: string; members: number }[] = [];
  const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const endOfMonthStr = format(endOfMonth, "yyyy-MM-dd");
    const monthName = months[d.getMonth()];
    const monthStr = format(d, "yyyy-MM");

    let monthRev = 0;
    let cumulativeMembers = 0;

    members.forEach(m => {
      m.payments?.forEach(p => {
        if (p.date.startsWith(monthStr)) {
          monthRev += Number(p.amount);
        }
      });
      if (m.join_date && m.join_date <= endOfMonthStr) {
        cumulativeMembers++;
      }
    });

    revenueData.push({ month: monthName, revenue: monthRev });
    memberGrowthData.push({ month: monthName, members: cumulativeMembers });
  }

  return {
    totalMembers: members.length,
    activeMembers: activeMembers.length,
    totalRevenue,
    todayAttendance,
    notifications,
    revenueData,
    memberGrowthData,
  };
}
