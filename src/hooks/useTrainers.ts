import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  isDemoMode,
  demoGetTrainers,
  demoAddTrainer,
  demoUpdateTrainer,
  demoDeleteTrainer,
} from "@/lib/demo-store";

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
      if (isDemoMode()) return demoGetTrainers();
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
      if (isDemoMode()) {
        demoAddTrainer(trainer);
        return;
      }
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

export const useUpdateTrainer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<NewTrainer> }) => {
      if (isDemoMode()) {
        demoUpdateTrainer(id, data);
        return;
      }
      const { error } = await supabase.from("trainers").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Coach mis à jour !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};

export const useDeleteTrainer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode()) {
        demoDeleteTrainer(id);
        return;
      }
      const { error } = await supabase.from("trainers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Coach supprimé.");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
