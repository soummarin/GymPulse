import { motion } from "framer-motion";
import { Users, CreditCard, Wallet, CalendarCheck, TrendingUp, Loader2 } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatDZD } from "@/lib/mock-data";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";

const Dashboard = () => {
  const { data, isLoading, error } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col h-full w-full items-center justify-center p-6 text-center space-y-4">
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive max-w-md">
          <h3 className="font-bold mb-2">Erreur de base de données</h3>
          <p className="text-sm">
            {error instanceof Error ? error.message : "Erreur de chargement. Avez-vous exécuté le script SQL dans Supabase ?"}
          </p>
        </div>
      </div>
    );
  }

  const { totalMembers, activeMembers, totalRevenue, todayAttendance, notifications, revenueData, memberGrowthData } = data;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold text-foreground">Tableau de bord</h1>
        <p className="text-muted-foreground text-sm mt-1">Bienvenue. Voici un aperçu de votre salle.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Membres" value={totalMembers} change="En direct" changeType="neutral" icon={Users} delay={0} />
        <StatCard title="Abonnements Actifs" value={activeMembers} change={`${totalMembers - activeMembers} inactifs`} changeType="neutral" icon={CreditCard} delay={0.05} />
        <StatCard title="Revenu Mensuel" value={formatDZD(Math.round(totalRevenue))} change="Revenu total généré" changeType="positive" icon={Wallet} delay={0.1} />
        <StatCard title="Présence Aujourd'hui" value={todayAttendance} change={`${totalMembers} membres total`} changeType="neutral" icon={CalendarCheck} delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">Revenus (6 mois)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 15%, 18%)" />
              <XAxis dataKey="month" stroke="hsl(215, 12%, 52%)" fontSize={12} />
              <YAxis stroke="hsl(215, 12%, 52%)" tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(225, 20%, 11%)", border: "1px solid hsl(225, 15%, 18%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} formatter={(v: number) => [`${v.toLocaleString()} DA`, "Revenu"]} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(160, 84%, 39%)" fill="url(#revenueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">Croissance des membres</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={memberGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 15%, 18%)" />
              <XAxis dataKey="month" stroke="hsl(215, 12%, 52%)" fontSize={12} />
              <YAxis stroke="hsl(215, 12%, 52%)" fontSize={12} />
              <Tooltip contentStyle={{ background: "hsl(225, 20%, 11%)", border: "1px solid hsl(225, 15%, 18%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
              <Bar dataKey="members" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-xl p-5">
        <h3 className="font-display font-semibold text-foreground mb-3">Alertes récentes</h3>
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
              <Badge variant="outline" className={
                n.type === "warning" ? "bg-warning/10 text-warning border-warning/20" :
                n.type === "danger" ? "bg-destructive/10 text-destructive border-destructive/20" :
                "bg-info/10 text-info border-info/20"
              }>
                {n.type === "warning" ? "Attention" : n.type === "danger" ? "Urgent" : "Info"}
              </Badge>
              <span className="text-sm text-foreground flex-1">{n.message}</span>
              <span className="text-xs text-muted-foreground">{n.date}</span>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-sm text-muted-foreground p-2">Aucune alerte à afficher.</div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
