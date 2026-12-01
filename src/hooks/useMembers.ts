import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getLatestSubscription } from "@/lib/subscription-utils";
import {
  isDemoMode,
  demoGetMembers,
  demoGetMember,
  demoAddMember,
  demoDeleteMember,
  demoUpdateMember,
  demoAddWeightEntry,
} from "@/lib/demo-store";

export type MemberRow = {
  id: string;
  name: string;
  age: number;
  phone: string;
  email: string;
  gender: "male" | "female" | "other";
  fitness_goal: string;
  join_date: string;
  avatar: string | null;
  trainer_id: string | null;
  created_at: string;
};

export type SubscriptionRow = {
  id: string;
  member_id: string;
  plan: "monthly" | "3-months" | "6-months" | "yearly";
  start_date: string;
  end_date: string;
  total_sessions: number | null;
  used_sessions: number;
  status: "active" | "expiring" | "expired";
  price: number;
};

export type AttendanceRow = {
  id: string;
  member_id: string;
  date: string;
  check_in: string;
  check_out: string | null;
};

export type PaymentRow = {
  id: string;
  member_id: string;
  date: string;
  amount: number;
  method: "cash" | "card";
  description: string;
};

export type WeightRow = {
  id: string;
  member_id: string;
  date: string;
  weight: number;
};

export type MemberWithRelations = MemberRow & {
  subscriptions: SubscriptionRow[];
  attendance: AttendanceRow[];
  payments: PaymentRow[];
  weight_history: WeightRow[];
};

export const useMembers = () => {
  return useQuery<MemberWithRelations[]>({
    queryKey: ["members"],
    queryFn: async () => {
      if (isDemoMode()) return demoGetMembers();
      const { data, error } = await supabase
        .from("members")
        .select(`
          *,
          subscriptions(*),
          attendance(*),
          payments(*),
          weight_history(*)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as MemberWithRelations[]) || [];
    },
  });
};

export const useMember = (id: string) => {
  return useQuery<MemberWithRelations | null>({
    queryKey: ["member", id],
    queryFn: async () => {
      if (isDemoMode()) return demoGetMember(id);
      const { data, error } = await supabase
        .from("members")
        .select(`
          *,
          subscriptions(*),
          attendance(*),
          payments(*),
          weight_history(*)
        `)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as MemberWithRelations) || null;
    },
    enabled: !!id,
  });
};

export type NewMember = {
  name: string;
  age: number;
  phone: string;
  email: string;
  gender: "male" | "female" | "other";
  fitness_goal: string;
  join_date: string;
  trainer_id?: string | null;
};

export const useAddMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (member: NewMember) => {
      if (isDemoMode()) return demoAddMember(member);
      const { data, error } = await supabase.from("members").insert(member).select().single();
      if (error) throw error;
      return data as MemberRow;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Membre ajouté avec succès !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const useDeleteMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode()) {
        demoDeleteMember(id);
        return;
      }
      const { error } = await supabase.from("members").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions-page"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      toast.success("Membre supprimé.");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const useUpdateMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<NewMember> }) => {
      if (isDemoMode()) {
        demoUpdateMember(id, data);
        return;
      }
      const { error } = await supabase.from("members").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["member", id] });
      toast.success("Profil mis à jour !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const useAddWeightEntry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId, weight, date }: { memberId: string; weight: number; date: string }) => {
      if (isDemoMode()) {
        demoAddWeightEntry(memberId, weight, date);
        return;
      }
      const { error } = await supabase.from("weight_history").insert({
        member_id: memberId,
        weight,
        date,
      });
      if (error) throw error;
    },
    onSuccess: (_data, { memberId }) => {
      queryClient.invalidateQueries({ queryKey: ["member", memberId] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Mesure de poids enregistrée !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const getMemberInsights = (member: MemberWithRelations) => {
  const now = new Date();
  const attendance = member.attendance || [];

  const thisWeekAttendance = attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff <= 7;
  }).length;

  const thisMonthAttendance = attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff <= 30;
  }).length;

  const lastMonthAttendance = attendance.filter(a => {
    const diff = (now.getTime() - new Date(a.date).getTime()) / 86400000;
    return diff > 30 && diff <= 60;
  }).length;

  const consistencyScore = Math.min(100, Math.round((thisMonthAttendance / 20) * 100));
  const trend =
    thisMonthAttendance > lastMonthAttendance
      ? "increasing"
      : thisMonthAttendance < lastMonthAttendance
      ? "decreasing"
      : "stable";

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

  const activeSub = getLatestSubscription(member.subscriptions);
  const daysRemaining = activeSub
    ? Math.max(0, Math.ceil((new Date(activeSub.end_date).getTime() - now.getTime()) / 86400000))
    : 0;

  return {
    thisWeekAttendance,
    thisMonthAttendance,
    lastMonthAttendance,
    consistencyScore,
    trend,
    riskLevel,
    message,
    daysRemaining,
  };
};
