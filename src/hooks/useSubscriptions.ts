import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type SubscriptionWithMember = {
  id: string;
  member_id: string;
  plan: "monthly" | "3-months" | "6-months" | "yearly";
  start_date: string;
  end_date: string;
  total_sessions: number | null;
  used_sessions: number;
  status: "active" | "expiring" | "expired";
  price: number;
  created_at?: string;
  members: { name: string; email: string } | null;
};

export const useSubscriptions = () => {
  return useQuery<SubscriptionWithMember[]>({
    queryKey: ["subscriptions-page"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*, members(name, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as SubscriptionWithMember[]) || [];
    },
  });
};

export interface NewSubscriptionData {
  member_id: string;
  plan: "monthly" | "3-months" | "6-months" | "yearly";
  start_date: string;
  end_date: string;
  total_sessions: number | null;
  price: number;
  status: "active" | "expiring" | "expired";
  record_payment?: boolean;
  payment_method?: "cash" | "card";
}

export const useAddSubscription = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sub: NewSubscriptionData) => {
      const { data: subData, error: subError } = await supabase
        .from("subscriptions")
        .insert({
          member_id: sub.member_id,
          plan: sub.plan,
          start_date: sub.start_date,
          end_date: sub.end_date,
          total_sessions: sub.total_sessions,
          used_sessions: 0,
          status: sub.status,
          price: sub.price,
        })
        .select()
        .single();

      if (subError) throw subError;

      if (sub.record_payment !== false) {
        const planDescriptions: Record<string, string> = {
          monthly: "Abonnement Mensuel",
          "3-months": "Abonnement Trimestriel (3 mois)",
          "6-months": "Abonnement Semestriel (6 mois)",
          yearly: "Abonnement Annuel",
        };

        const { error: paymentError } = await supabase.from("payments").insert({
          member_id: sub.member_id,
          date: sub.start_date,
          amount: sub.price,
          method: sub.payment_method || "cash",
          description: planDescriptions[sub.plan] || "Souscription abonnement",
        });

        if (paymentError) {
          console.warn("Could not auto-record payment:", paymentError.message);
        }
      }

      return subData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions-page"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast.success("Abonnement activé avec succès !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
