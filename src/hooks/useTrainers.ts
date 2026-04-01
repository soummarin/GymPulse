import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type TrainerRow = {
  id: string;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  avatar: string | null;
  created_at: string;
};

export const useTrainers = () => {
  return useQuery<TrainerRow[]>({
    queryKey: ["trainers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trainers")
        .select("*")
        .order("name");
      if (error) throw error;
      return data || [];
    },
  });
};

export type NewTrainer = {
  name: string;
  specialization: string;
  phone: string;
  email: string;
  avatar?: string | null;
};

export const useAddTrainer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (trainer: NewTrainer) => {
      const { error } = await supabase.from("trainers").insert(trainer);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      toast.success("Coach ajouté avec succès !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
