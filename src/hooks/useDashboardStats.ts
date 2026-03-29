import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      // Fetch members with subscriptions, attendance, and payments
      const { data: membersData, error: membersError } = await supabase
        .from('members')
        .select(`
          id,
          name,
          join_date,
          subscriptions (status, price, start_date, end_date),
          attendance (date),
          payments (amount, date)
        `);

      if (membersError) throw membersError;

      const { data: notificationsData, error: notificationsError } = await supabase
        .from('notifications')
        .select('*')
        .order('date', { ascending: false })
        .limit(5);

      if (notificationsError) throw notificationsError;

      // Ensure data is structured
      const members = membersData || [];
      const notifications = notificationsData || [];

      // Calculate stats
      const activeMembers = members.filter(m => 
        m.subscriptions?.some(s => s.status === "active" || s.status === "expiring")
      );

      const totalRevenue = members.reduce((sum, m) => {
        const memberPayments = m.payments || [];
        return sum + memberPayments.reduce((s, p) => s + Number(p.amount), 0);
      }, 0);

      const todayStr = format(new Date(), 'yyyy-MM-dd');
      const todayAttendance = members.filter(m => 
        m.attendance?.some(a => a.date === todayStr)
      ).length;

      // Group revenue by month dynamically (simplified last 6 months)
      const revenueData: {month: string, revenue: number}[] = [];
      const memberGrowthData: {month: string, members: number}[] = [];
      
      const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
        const endOfMonthStr = format(endOfMonth, 'yyyy-MM-dd');
        
        const monthName = months[d.getMonth()];
        const monthStr = format(d, 'yyyy-MM');
        
        // Revenue & Growth for this month
        let monthRev = 0;
        let cumulativeMembers = 0;
        
        members.forEach(m => {
          m.payments?.forEach(p => {
             if (p.date.startsWith(monthStr)) {
               monthRev += Number(p.amount);
             }
          });
          if (m.join_date && m.join_date <= endOfMonthStr) {
            cumulativeMembers++;
          }
        });
        
        revenueData.push({ month: monthName, revenue: monthRev });
        memberGrowthData.push({ month: monthName, members: cumulativeMembers });
      }
      
      return {
        totalMembers: members.length,
        activeMembers: activeMembers.length,
        totalRevenue,
        todayAttendance,
        notifications,
        revenueData,
        memberGrowthData
      };
    }
  });
};
