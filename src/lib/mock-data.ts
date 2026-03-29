export interface Member {
  id: string;
  name: string;
  age: number;
  phone: string;
  email: string;
  gender: "male" | "female" | "other";
  fitnessGoal: string;
  joinDate: string;
  avatar?: string;
  trainerId?: string;
  subscription: Subscription;
  attendance: AttendanceRecord[];
  payments: Payment[];
  weightHistory: WeightEntry[];
}

export interface Subscription {
  plan: "monthly" | "3-months" | "6-months" | "yearly";
  startDate: string;
  endDate: string;
  totalSessions?: number;
  usedSessions?: number;
  status: "active" | "expiring" | "expired";
  price: number;
}

export interface AttendanceRecord {
  date: string;
  checkIn: string;
  checkOut?: string;
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: "cash" | "card";
  description: string;
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface Trainer {
  id: string;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  memberIds: string[];
  avatar?: string;
}

export interface Notification {
  id: string;
  type: "warning" | "info" | "danger";
  message: string;
  date: string;
  read: boolean;
}

const today = new Date();
const fmt = (d: Date) => d.toISOString().split("T")[0];
const daysAgo = (n: number) => fmt(new Date(today.getTime() - n * 86400000));
const daysFromNow = (n: number) => fmt(new Date(today.getTime() + n * 86400000));

export const formatDZD = (amount: number) => `${amount.toLocaleString("fr-DZ")} DA`;

export const trainers: Trainer[] = [
  { id: "t1", name: "Karim Benali", specialization: "Musculation", phone: "+213 555 12 34 56", email: "karim@gym.dz", memberIds: ["m1", "m3", "m5"] },
  { id: "t2", name: "Amina Hadj", specialization: "Yoga & Souplesse", phone: "+213 555 23 45 67", email: "amina@gym.dz", memberIds: ["m2", "m4"] },
  { id: "t3", name: "Yacine Mebarki", specialization: "HIIT & Cardio", phone: "+213 555 34 56 78", email: "yacine@gym.dz", memberIds: ["m6", "m7"] },
];

function generateAttendance(_memberId: string, frequency: number): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  for (let i = 0; i < 60; i++) {
    if (Math.random() < frequency) {
      records.push({
        date: daysAgo(i),
        checkIn: `${7 + Math.floor(Math.random() * 10)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
        checkOut: `${9 + Math.floor(Math.random() * 10)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      });
    }
  }
  return records;
}

function generateWeightHistory(start: number, trend: number): WeightEntry[] {
  return Array.from({ length: 12 }, (_, i) => ({
    date: daysAgo((11 - i) * 7),
    weight: +(start + trend * i + (Math.random() - 0.5) * 2).toFixed(1),
  }));
}

export const members: Member[] = [
  {
    id: "m1", name: "Ahmed Boudjemaa", age: 28, phone: "+213 661 12 34 56", email: "ahmed@email.dz", gender: "male",
    fitnessGoal: "Prise de masse", joinDate: daysAgo(120), trainerId: "t1",
    subscription: { plan: "6-months", startDate: daysAgo(90), endDate: daysFromNow(90), totalSessions: 72, usedSessions: 45, status: "active", price: 18000 },
    attendance: generateAttendance("m1", 0.7), payments: [
      { id: "p1", date: daysAgo(90), amount: 18000, method: "card", description: "Abonnement 6 mois" },
    ],
    weightHistory: generateWeightHistory(75, 0.5),
  },
  {
    id: "m2", name: "Fatima Zahra Kaci", age: 24, phone: "+213 770 23 45 67", email: "fatima@email.dz", gender: "female",
    fitnessGoal: "Perte de poids", joinDate: daysAgo(200), trainerId: "t2",
    subscription: { plan: "yearly", startDate: daysAgo(180), endDate: daysFromNow(185), status: "active", price: 30000 },
    attendance: generateAttendance("m2", 0.85), payments: [
      { id: "p2", date: daysAgo(180), amount: 30000, method: "card", description: "Abonnement annuel" },
    ],
    weightHistory: generateWeightHistory(68, -0.4),
  },
  {
    id: "m3", name: "Sofiane Djellali", age: 32, phone: "+213 550 34 56 78", email: "sofiane@email.dz", gender: "male",
    fitnessGoal: "Remise en forme", joinDate: daysAgo(60), trainerId: "t1",
    subscription: { plan: "monthly", startDate: daysAgo(25), endDate: daysFromNow(3), totalSessions: 12, usedSessions: 10, status: "expiring", price: 4000 },
    attendance: generateAttendance("m3", 0.5), payments: [
      { id: "p3", date: daysAgo(25), amount: 4000, method: "cash", description: "Abonnement mensuel" },
    ],
    weightHistory: generateWeightHistory(82, -0.2),
  },
  {
    id: "m4", name: "Lina Bouzid", age: 26, phone: "+213 661 45 67 89", email: "lina@email.dz", gender: "female",
    fitnessGoal: "Souplesse", joinDate: daysAgo(300), trainerId: "t2",
    subscription: { plan: "3-months", startDate: daysAgo(100), endDate: daysAgo(10), status: "expired", price: 10000 },
    attendance: generateAttendance("m4", 0.15), payments: [
      { id: "p4", date: daysAgo(100), amount: 10000, method: "card", description: "Abonnement 3 mois" },
    ],
    weightHistory: generateWeightHistory(58, 0.1),
  },
  {
    id: "m5", name: "Amine Rahmani", age: 30, phone: "+213 770 56 78 90", email: "amine@email.dz", gender: "male",
    fitnessGoal: "Prise de masse", joinDate: daysAgo(45), trainerId: "t1",
    subscription: { plan: "3-months", startDate: daysAgo(30), endDate: daysFromNow(60), totalSessions: 36, usedSessions: 14, status: "active", price: 10000 },
    attendance: generateAttendance("m5", 0.6), payments: [
      { id: "p5", date: daysAgo(30), amount: 10000, method: "card", description: "Abonnement 3 mois" },
    ],
    weightHistory: generateWeightHistory(70, 0.6),
  },
  {
    id: "m6", name: "Meriem Soltani", age: 22, phone: "+213 550 67 89 01", email: "meriem@email.dz", gender: "female",
    fitnessGoal: "Perte de poids", joinDate: daysAgo(15), trainerId: "t3",
    subscription: { plan: "monthly", startDate: daysAgo(10), endDate: daysFromNow(20), totalSessions: 12, usedSessions: 4, status: "active", price: 4000 },
    attendance: generateAttendance("m6", 0.4), payments: [
      { id: "p6", date: daysAgo(10), amount: 4000, method: "cash", description: "Abonnement mensuel" },
    ],
    weightHistory: generateWeightHistory(72, -0.3),
  },
  {
    id: "m7", name: "Nabil Hamidi", age: 35, phone: "+213 661 78 90 12", email: "nabil@email.dz", gender: "male",
    fitnessGoal: "Endurance", joinDate: daysAgo(250), trainerId: "t3",
    subscription: { plan: "monthly", startDate: daysAgo(35), endDate: daysAgo(5), status: "expired", price: 4000 },
    attendance: generateAttendance("m7", 0.1), payments: [
      { id: "p7", date: daysAgo(35), amount: 4000, method: "card", description: "Abonnement mensuel" },
    ],
    weightHistory: generateWeightHistory(88, 0.2),
  },
  {
    id: "m8", name: "Sara Belkacem", age: 29, phone: "+213 770 89 01 23", email: "sara@email.dz", gender: "female",
    fitnessGoal: "Tonification", joinDate: daysAgo(90),
    subscription: { plan: "6-months", startDate: daysAgo(60), endDate: daysFromNow(120), status: "active", price: 18000 },
    attendance: generateAttendance("m8", 0.75), payments: [
      { id: "p8", date: daysAgo(60), amount: 18000, method: "card", description: "Abonnement 6 mois" },
    ],
    weightHistory: generateWeightHistory(63, -0.15),
  },
];

export const notifications: Notification[] = [
  { id: "n1", type: "warning", message: "L'abonnement de Sofiane Djellali expire dans 3 jours", date: fmt(today), read: false },
  { id: "n2", type: "danger", message: "L'abonnement de Nabil Hamidi a expiré", date: daysAgo(5), read: false },
  { id: "n3", type: "info", message: "Lina Bouzid n'est pas venue depuis 2 semaines", date: daysAgo(1), read: false },
  { id: "n4", type: "warning", message: "L'abonnement de Lina Bouzid a expiré", date: daysAgo(10), read: true },
];

export const revenueData = [
  { month: "Juil", revenue: 180000 },
  { month: "Août", revenue: 220000 },
  { month: "Sep", revenue: 250000 },
  { month: "Oct", revenue: 230000 },
  { month: "Nov", revenue: 280000 },
  { month: "Déc", revenue: 260000 },
  { month: "Jan", revenue: 300000 },
  { month: "Fév", revenue: 320000 },
  { month: "Mar", revenue: 350000 },
];

export const memberGrowthData = [
  { month: "Juil", members: 42 },
  { month: "Août", members: 48 },
  { month: "Sep", members: 55 },
  { month: "Oct", members: 58 },
  { month: "Nov", members: 63 },
  { month: "Déc", members: 60 },
  { month: "Jan", members: 67 },
  { month: "Fév", members: 72 },
  { month: "Mar", members: 78 },
];

export function getMemberInsights(member: Member) {
  const now = new Date();
  const thisWeekAttendance = member.attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff <= 7;
  }).length;

  const thisMonthAttendance = member.attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff <= 30;
  }).length;

  const lastMonthAttendance = member.attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff > 30 && diff <= 60;
  }).length;

  const consistencyScore = Math.min(100, Math.round((thisMonthAttendance / 20) * 100));
  const trend = thisMonthAttendance > lastMonthAttendance ? "increasing" : thisMonthAttendance < lastMonthAttendance ? "decreasing" : "stable";

  let riskLevel: "high" | "medium" | "low";
  let message: string;
  if (consistencyScore >= 70) {
    riskLevel = "low";
    message = "Ce membre est très actif 🔥";
  } else if (consistencyScore >= 40) {
    riskLevel = "medium";
    message = "Ce membre a une activité modérée";
  } else {
    riskLevel = "high";
    message = "Ce membre risque d'abandonner ⚠️";
  }

  const daysRemaining = Math.max(0, Math.ceil((new Date(member.subscription.endDate).getTime() - now.getTime()) / 86400000));

  return { thisWeekAttendance, thisMonthAttendance, lastMonthAttendance, consistencyScore, trend, riskLevel, message, daysRemaining };
}

export function getSubscriptionStatus(sub: Subscription) {
  const now = new Date();
  const end = new Date(sub.endDate);
  const diff = Math.ceil((end.getTime() - now.getTime()) / 86400000);
  if (diff <= 0) return "expired";
  if (diff <= 5) return "expiring";
  return "active";
}
