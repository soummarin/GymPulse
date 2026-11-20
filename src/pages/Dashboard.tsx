import { useState } from "react";
import { motion } from "framer-motion";
import { Users, CreditCard, Wallet, CalendarCheck, TrendingUp, Loader2, Sparkles, RefreshCw } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatDZD } from "@/lib/mock-data";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { seedDemoDatabase } from "@/lib/seed-data";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const Dashboard = () => {
  const { data, isLoading, error, refetch } = useDashboardStats();
  const queryClient = useQueryClient();
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    const res = await seedDemoDatabase();
    setSeeding(false);
    if (res.success) {
      toast.success(res.message);
      queryClient.invalidateQueries();
      refetch();
    } else {
      toast.error(res.message);
    }
  };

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
        <div className="p-6 rounded-2xl bg-card border border-border/60 text-foreground max-w-md shadow-lg space-y-3">
          <div className="h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <CreditCard className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-lg">Base de données non initialisée</h3>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Erreur de chargement des données Supabase."}
          </p>
          <p className="text-xs text-muted-foreground">
            Exécutez le script SQL dans votre projet Supabase ou cliquez ci-dessous pour charger les données de démo si les tables existent.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <Button
              className="gradient-primary text-primary-foreground text-xs"
              onClick={handleSeed}
              disabled={seeding}
            >
              {seeding ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
              Charger données démo
            </Button>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs">
              <RefreshCw className="h-3.5 w-3.5 mr-1" /> Réessayer
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { totalMembers, activeMembers, totalRevenue, todayAttendance, notifications, revenueData, memberGrowthData } = data;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Tableau de bord</h1>
          <p className="text-muted-foreground text-sm mt-1">Aperçu en temps réel des performances de votre salle de sport.</p>
        </div>
        {totalMembers === 0 && (
          <Button
            size="sm"
            className="gradient-primary text-primary-foreground shadow-sm"
            onClick={handleSeed}
            disabled={seeding}
          >
            {seeding ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Sparkles className="h-4 w-4 mr-1.5" />}
            Charger données de démonstration
          </Button>
        )}
      </motion.div>

      {totalMembers === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Initialisation rapide de votre espace démo</p>
              <p className="text-xs text-muted-foreground">Votre base de données est vide. Remplissez-la avec des membres, coachs et graphiques réalistes.</p>
            </div>
          </div>
          <Button size="sm" className="gradient-primary text-primary-foreground whitespace-nowrap" onClick={handleSeed} disabled={seeding}>
            {seeding ? "Génération..." : "Générer les données"}
          </Button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Membres" value={totalMembers} change="En direct" changeType="neutral" icon={Users} delay={0} />
        <StatCard title="Abonnements Actifs" value={activeMembers} change={`${totalMembers - activeMembers} inactifs`} changeType="neutral" icon={CreditCard} delay={0} />
        <StatCard title="Revenu Mensuel" value={formatDZD(Math.round(totalRevenue))} change="Revenu total généré" changeType="positive" icon={Wallet} delay={0} />
        <StatCard title="Présence Aujourd'hui" value={todayAttendance} change={`${totalMembers} membres total`} changeType="neutral" icon={CalendarCheck} delay={0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="glass-card rounded-xl p-5 border border-border/50">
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

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="glass-card rounded-xl p-5 border border-border/50">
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

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="glass-card rounded-xl p-5 border border-border/50">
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
