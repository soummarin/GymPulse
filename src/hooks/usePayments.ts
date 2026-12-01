import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isDemoMode, demoGetPayments, demoAddPayment, demoDeletePayment } from "@/lib/demo-store";

export type PaymentWithMember = {
  id: string;
  member_id: string;
  date: string;
  amount: number;
  method: "cash" | "card";
  description: string;
  members: { name: string } | null;
};

export const usePayments = () => {
  return useQuery<PaymentWithMember[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      if (isDemoMode()) return demoGetPayments();
      const { data, error } = await supabase
        .from("payments")
        .select("*, members(name)")
        .order("date", { ascending: false });
      if (error) throw error;
      return (data as unknown as PaymentWithMember[]) || [];
    },
  });
};

export type NewPayment = {
  member_id: string;
  date: string;
  amount: number;
  method: "cash" | "card";
  description: string;
};

export const useAddPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payment: NewPayment) => {
      if (isDemoMode()) {
        demoAddPayment(payment);
        return;
      }
      const { error } = await supabase.from("payments").insert(payment);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Paiement enregistré !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const useDeletePayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode()) {
        demoDeletePayment(id);
        return;
      }
      const { error } = await supabase.from("payments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Paiement supprimé.");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
