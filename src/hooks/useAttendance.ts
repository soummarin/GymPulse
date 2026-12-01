import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";
import { isDemoMode, demoGetAttendance, demoCheckIn } from "@/lib/demo-store";

export type AttendanceWithMember = {
  id: string;
  member_id: string;
  date: string;
  check_in: string;
  check_out: string | null;
  members: { name: string } | null;
};

export const useAttendance = (dateFilter?: string) => {
  return useQuery<AttendanceWithMember[]>({
    queryKey: ["attendance", dateFilter],
    queryFn: async () => {
      if (isDemoMode()) return demoGetAttendance(dateFilter);
      let query = supabase
        .from("attendance")
        .select("*, members(name)")
        .order("date", { ascending: false })
        .order("check_in", { ascending: false });
      if (dateFilter) {
        query = query.eq("date", dateFilter);
      }
      const { data, error } = await query.limit(100);
      if (error) throw error;
      return (data as unknown as AttendanceWithMember[]) || [];
    },
  });
};

export const useCheckIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId }: { memberId: string }) => {
      if (isDemoMode()) {
        demoCheckIn(memberId);
        return;
      }
      const today = format(new Date(), "yyyy-MM-dd");
      const now = format(new Date(), "HH:mm");

      const { error: attError } = await supabase
        .from("attendance")
        .insert({ member_id: memberId, date: today, check_in: now });
      if (attError) throw attError;

      const { data: sub } = await supabase
        .from("subscriptions")
        .select("id, used_sessions")
        .eq("member_id", memberId)
        .in("status", ["active", "expiring"])
        .order("end_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (sub) {
        await supabase
          .from("subscriptions")
          .update({ used_sessions: (sub.used_sessions || 0) + 1 })
          .eq("id", sub.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions-page"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast.success("Présence enregistrée !");
    },
    onError: (err: Error) => toast.error(`Erreur: ${err.message}`),
  });
};
