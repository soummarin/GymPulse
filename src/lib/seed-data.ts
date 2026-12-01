import { supabase } from "@/integrations/supabase/client";
import { format, subDays, subMonths } from "date-fns";

export async function seedDemoDatabase(): Promise<{ success: boolean; message: string }> {
  try {
    const today = new Date();
    const todayStr = format(today, "yyyy-MM-dd");

    // 1. Insert Trainers
    const trainersData = [
      { name: "Karim Benali", specialization: "Musculation & Force", phone: "+213 555 12 34 56", email: "karim.coach@gympulse.dz" },
      { name: "Amina Hadj", specialization: "Yoga & Pilates", phone: "+213 555 23 45 67", email: "amina.coach@gympulse.dz" },
      { name: "Yacine Mebarki", specialization: "HIIT & Spinning", phone: "+213 555 34 56 78", email: "yacine.coach@gympulse.dz" },
      { name: "Sarah Lahlou", specialization: "Cross-Training & Cardio", phone: "+213 555 45 67 89", email: "sarah.coach@gympulse.dz" },
    ];

    const { data: insertedTrainers, error: tErr } = await supabase
      .from("trainers")
      .insert(trainersData)
      .select();

    if (tErr) throw tErr;

    const tIds = (insertedTrainers || []).map(t => t.id);

    // 2. Insert Members
    const membersData = [
      {
        name: "Yassine Boualem",
        email: "yassine.boualem@gmail.com",
        phone: "+213 550 11 22 33",
        age: 26,
        gender: "male" as const,
        fitness_goal: "Prise de masse",
        join_date: format(subMonths(today, 6), "yyyy-MM-dd"),
        trainer_id: tIds[0] || null,
      },
      {
        name: "Inas Soummar",
        email: "inas.soummar@gmail.com",
        phone: "+213 551 22 33 44",
        age: 23,
        gender: "female" as const,
        fitness_goal: "Remise en forme",
        join_date: format(subMonths(today, 4), "yyyy-MM-dd"),
        trainer_id: tIds[1] || null,
      },
      {
        name: "Sofiane Amrani",
        email: "sofiane.amrani@gmail.com",
        phone: "+213 552 33 44 55",
        age: 31,
        gender: "male" as const,
        fitness_goal: "Perte de poids",
        join_date: format(subMonths(today, 8), "yyyy-MM-dd"),
        trainer_id: tIds[2] || null,
      },
      {
        name: "Lina Cherif",
        email: "lina.cherif@gmail.com",
        phone: "+213 553 44 55 66",
        age: 28,
        gender: "female" as const,
        fitness_goal: "Souplesse",
        join_date: format(subMonths(today, 3), "yyyy-MM-dd"),
        trainer_id: tIds[1] || null,
      },
      {
        name: "Mehdi Belkacem",
        email: "mehdi.belkacem@gmail.com",
        phone: "+213 554 55 66 77",
        age: 35,
        gender: "male" as const,
        fitness_goal: "Prise de masse",
        join_date: format(subMonths(today, 12), "yyyy-MM-dd"),
        trainer_id: tIds[0] || null,
      },
      {
        name: "Nadia Zerrouki",
        email: "nadia.zerrouki@gmail.com",
        phone: "+213 556 66 77 88",
        age: 25,
        gender: "female" as const,
        fitness_goal: "Remise en forme",
        join_date: format(subMonths(today, 2), "yyyy-MM-dd"),
        trainer_id: tIds[3] || null,
      },
      {
        name: "Walid Mansouri",
        email: "walid.mansouri@gmail.com",
        phone: "+213 557 77 88 99",
        age: 29,
        gender: "male" as const,
        fitness_goal: "Perte de poids",
        join_date: format(subMonths(today, 5), "yyyy-MM-dd"),
        trainer_id: tIds[2] || null,
      },
    ];

    const { data: insertedMembers, error: mErr } = await supabase
      .from("members")
      .insert(membersData)
      .select();

    if (mErr) throw mErr;

    const mList = insertedMembers || [];

    // 3. Insert Subscriptions
    const subscriptionsData = [
      {
        member_id: mList[0].id,
        plan: "3-months" as const,
        start_date: format(subMonths(today, 1), "yyyy-MM-dd"),
        end_date: format(subDays(today, -60), "yyyy-MM-dd"),
        price: 10000,
        status: "active" as const,
        used_sessions: 14,
        total_sessions: 36,
      },
      {
        member_id: mList[1].id,
        plan: "monthly" as const,
        start_date: format(subDays(today, 15), "yyyy-MM-dd"),
        end_date: format(subDays(today, -15), "yyyy-MM-dd"),
        price: 4000,
        status: "active" as const,
        used_sessions: 8,
        total_sessions: null,
      },
      {
        member_id: mList[2].id,
        plan: "monthly" as const,
        start_date: format(subDays(today, 28), "yyyy-MM-dd"),
        end_date: format(subDays(today, -2), "yyyy-MM-dd"),
        price: 4000,
        status: "expiring" as const,
        used_sessions: 11,
        total_sessions: 12,
      },
      {
        member_id: mList[3].id,
        plan: "6-months" as const,
        start_date: format(subMonths(today, 2), "yyyy-MM-dd"),
        end_date: format(subMonths(today, -4), "yyyy-MM-dd"),
        price: 18000,
        status: "active" as const,
        used_sessions: 22,
        total_sessions: null,
      },
      {
        member_id: mList[4].id,
        plan: "yearly" as const,
        start_date: format(subMonths(today, 5), "yyyy-MM-dd"),
        end_date: format(subMonths(today, -7), "yyyy-MM-dd"),
        price: 30000,
        status: "active" as const,
        used_sessions: 55,
        total_sessions: null,
      },
      {
        member_id: mList[5].id,
        plan: "monthly" as const,
        start_date: format(subMonths(today, 1), "yyyy-MM-dd"),
        end_date: format(subDays(today, 1), "yyyy-MM-dd"),
        price: 4000,
        status: "expired" as const,
        used_sessions: 12,
        total_sessions: 12,
      },
      {
        member_id: mList[6].id,
        plan: "3-months" as const,
        start_date: format(subDays(today, 10), "yyyy-MM-dd"),
        end_date: format(subDays(today, -80), "yyyy-MM-dd"),
        price: 10000,
        status: "active" as const,
        used_sessions: 5,
        total_sessions: 36,
      },
    ];

    await supabase.from("subscriptions").insert(subscriptionsData);

    // 4. Insert Payments
    const paymentsData = [
      { member_id: mList[0].id, date: format(subMonths(today, 1), "yyyy-MM-dd"), amount: 10000, method: "card" as const, description: "Abonnement 3 Mois" },
      { member_id: mList[1].id, date: format(subDays(today, 15), "yyyy-MM-dd"), amount: 4000, method: "cash" as const, description: "Abonnement Mensuel" },
      { member_id: mList[2].id, date: format(subDays(today, 28), "yyyy-MM-dd"), amount: 4000, method: "cash" as const, description: "Abonnement Mensuel" },
      { member_id: mList[3].id, date: format(subMonths(today, 2), "yyyy-MM-dd"), amount: 18000, method: "card" as const, description: "Abonnement 6 Mois" },
      { member_id: mList[4].id, date: format(subMonths(today, 5), "yyyy-MM-dd"), amount: 30000, method: "card" as const, description: "Abonnement Annuel" },
      { member_id: mList[5].id, date: format(subMonths(today, 1), "yyyy-MM-dd"), amount: 4000, method: "cash" as const, description: "Abonnement Mensuel" },
      { member_id: mList[6].id, date: format(subDays(today, 10), "yyyy-MM-dd"), amount: 10000, method: "cash" as const, description: "Abonnement 3 Mois" },
    ];

    await supabase.from("payments").insert(paymentsData);

    // 5. Insert Attendance records for today and recent days
    const attendanceData: Array<{ member_id: string; date: string; check_in: string; check_out: string }> = [];

    // Today attendance for some members
    attendanceData.push(
      { member_id: mList[0].id, date: todayStr, check_in: "08:15", check_out: "09:45" },
      { member_id: mList[1].id, date: todayStr, check_in: "10:30", check_out: "11:50" },
      { member_id: mList[3].id, date: todayStr, check_in: "12:10", check_out: "13:20" },
      { member_id: mList[4].id, date: todayStr, check_in: "17:00", check_out: "18:40" }
    );

    // Past 14 days attendance for realistic charts
    for (let i = 1; i <= 14; i++) {
      const pastDate = format(subDays(today, i), "yyyy-MM-dd");
      mList.forEach((m, idx) => {
        if ((i + idx) % 2 === 0) {
          attendanceData.push({
            member_id: m.id,
            date: pastDate,
            check_in: `${8 + (idx % 6)}:15`,
            check_out: `${10 + (idx % 6)}:00`,
          });
        }
      });
    }

    await supabase.from("attendance").insert(attendanceData);

    // 6. Insert Weight history for members
    const weightData = [
      { member_id: mList[0].id, date: format(subMonths(today, 3), "yyyy-MM-dd"), weight: 74.0 },
      { member_id: mList[0].id, date: format(subMonths(today, 2), "yyyy-MM-dd"), weight: 75.2 },
      { member_id: mList[0].id, date: format(subMonths(today, 1), "yyyy-MM-dd"), weight: 76.5 },
      { member_id: mList[0].id, date: todayStr, weight: 77.8 },

      { member_id: mList[1].id, date: format(subMonths(today, 2), "yyyy-MM-dd"), weight: 64.0 },
      { member_id: mList[1].id, date: format(subMonths(today, 1), "yyyy-MM-dd"), weight: 62.5 },
      { member_id: mList[1].id, date: todayStr, weight: 61.2 },

      { member_id: mList[2].id, date: format(subMonths(today, 4), "yyyy-MM-dd"), weight: 92.0 },
      { member_id: mList[2].id, date: format(subMonths(today, 2), "yyyy-MM-dd"), weight: 88.5 },
      { member_id: mList[2].id, date: todayStr, weight: 85.0 },
    ];

    await supabase.from("weight_history").insert(weightData);

    // 7. Insert Notifications
    const notifsData = [
      {
        type: "warning" as const,
        message: "L'abonnement de Sofiane Amrani expire dans 2 jours.",
        date: todayStr,
        read: false,
      },
      {
        type: "danger" as const,
        message: "L'abonnement de Nadia Zerrouki a expiré hier.",
        date: format(subDays(today, 1), "yyyy-MM-dd"),
        read: false,
      },
      {
        type: "info" as const,
        message: "Nouveau planning des cours collectifs de la semaine mis à jour.",
        date: format(subDays(today, 3), "yyyy-MM-dd"),
        read: true,
      },
    ];

    await supabase.from("notifications").insert(notifsData);

    return { success: true, message: "Données de démonstration chargées avec succès !" };
  } catch (err: unknown) {
    console.error("Error seeding demo database:", err);
    const message = err instanceof Error ? err.message : "Erreur lors du chargement des données";
    return { success: false, message };
  }
}
