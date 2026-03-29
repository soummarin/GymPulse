import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

const planLabels: Record<string, string> = { monthly: "Mensuel", "3-months": "3 Mois", "6-months": "6 Mois", yearly: "Annuel" };
const planPrices: Record<string, number> = { monthly: 4000, "3-months": 10000, "6-months": 18000, yearly: 30000 };
export const formatDZDFn = (amount: number) => `${amount.toLocaleString("fr-DZ")} DA`;

const Subscriptions = () => {
  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ["subscriptions-page"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*, members(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const statusBadge = (s: string) => {
    const m: Record<string, string> = {
      active: "bg-success/10 text-success border-success/20",
      expiring: "bg-warning/10 text-warning border-warning/20",
      expired: "bg-destructive/10 text-destructive border-destructive/20",
    };
    return m[s] || "";
  };
  const statusLabel = (s: string) => s === "active" ? "Actif" : s === "expiring" ? "Expire bientôt" : "Expiré";

  const plans = Object.entries(planPrices).map(([key, price]) => ({
    key, label: planLabels[key], price,
    count: subscriptions.filter((s: { plan: string }) => s.plan === key).length,
  }));

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold text-foreground">Abonnements</h1>
        <p className="text-muted-foreground text-sm mt-1">Gérer les plans et abonnements des membres</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan, i) => (
          <motion.div key={plan.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="stat-card text-center">
            <p className="text-sm text-muted-foreground">{plan.label}</p>
            <p className="text-3xl font-display font-bold text-foreground mt-1">{formatDZDFn(plan.price)}</p>
            <p className="text-xs text-primary mt-2">{plan.count} membres</p>
          </motion.div>
        ))}
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground">
                <th className="text-left p-4 font-medium">Membre</th>
                <th className="text-left p-4 font-medium">Plan</th>
                <th className="text-left p-4 font-medium">Statut</th>
                <th className="text-left p-4 font-medium">Période</th>
                <th className="text-left p-4 font-medium">Séances</th>
                <th className="text-left p-4 font-medium">Jours restants</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((s: {
                id: string; plan: string; status: string; start_date: string; end_date: string;
                total_sessions: number | null; used_sessions: number; members: { name: string } | null;
              }) => {
                const end = new Date(s.end_date);
                const daysLeft = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400000));
                const sessionPct = s.total_sessions ? (s.used_sessions / s.total_sessions) * 100 : 0;
                return (
                  <tr key={s.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                          {s.members?.name.split(" ").map((n: string) => n[0]).join("") ?? "?"}
                        </div>
                        <span className="text-foreground font-medium">{s.members?.name ?? "—"}</span>
                      </div>
                    </td>
                    <td className="p-4 text-foreground">{planLabels[s.plan] ?? s.plan}</td>
                    <td className="p-4"><Badge variant="outline" className={`${statusBadge(s.status)} text-xs`}>{statusLabel(s.status)}</Badge></td>
                    <td className="p-4 text-muted-foreground">{s.start_date} → {s.end_date}</td>
                    <td className="p-4 w-40">
                      {s.total_sessions ? (
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{s.used_sessions}/{s.total_sessions}</span>
                          </div>
                          <Progress value={sessionPct} className="h-1.5" />
                        </div>
                      ) : <span className="text-muted-foreground text-xs">Illimité</span>}
                    </td>
                    <td className="p-4">
                      <span className={`font-semibold ${daysLeft <= 5 && daysLeft > 0 ? "text-warning" : daysLeft === 0 ? "text-destructive" : "text-foreground"}`}>
                        {daysLeft}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {subscriptions.length === 0 && (
                <tr><td colSpan={6} className="text-center p-8 text-muted-foreground">Aucun abonnement trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
