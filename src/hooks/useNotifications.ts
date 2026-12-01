import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  isDemoMode,
  demoGetNotifications,
  demoMarkNotificationRead,
  demoMarkAllRead,
} from "@/lib/demo-store";

export type NotificationRow = {
  id: string;
  type: "warning" | "info" | "danger";
  message: string;
  date: string;
  read: boolean;
  created_at: string;
};

export const useNotifications = () => {
  return useQuery<NotificationRow[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      if (isDemoMode()) return demoGetNotifications();
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode()) {
        demoMarkNotificationRead(id);
        return;
      }
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
};

export const useMarkAllRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (isDemoMode()) {
        demoMarkAllRead();
        return;
      }
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("read", false);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
};
