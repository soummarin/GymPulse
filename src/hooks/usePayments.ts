import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
      const { error } = await supabase.from("payments").insert(payment);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Paiement enregistré !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
