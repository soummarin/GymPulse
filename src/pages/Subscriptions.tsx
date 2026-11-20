import { useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Search, Calendar, CreditCard, CheckCircle2 } from "lucide-react";
import { useSubscriptions, useAddSubscription } from "@/hooks/useSubscriptions";
import { useMembers } from "@/hooks/useMembers";
import { format, addMonths, addYears } from "date-fns";
import { toast } from "sonner";

const planLabels: Record<string, string> = {
  monthly: "Mensuel",
  "3-months": "3 Mois",
  "6-months": "6 Mois",
  yearly: "Annuel"
};

const planPrices: Record<string, number> = {
  monthly: 4000,
  "3-months": 10000,
  "6-months": 18000,
  yearly: 30000
};

export const formatDZDFn = (amount: number) => `${amount.toLocaleString("fr-DZ")} DA`;

const Subscriptions = () => {
  const { data: subscriptions = [], isLoading: loadingSubs } = useSubscriptions();
  const { data: members = [], isLoading: loadingMembers } = useMembers();
  const addSubscription = useAddSubscription();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);

  // Form State
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "3-months" | "6-months" | "yearly">("monthly");
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [sessionsType, setSessionsType] = useState<"unlimited" | "limited">("unlimited");
  const [customSessions, setCustomSessions] = useState(12);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash");

  const isLoading = loadingSubs || loadingMembers;

  const calculateEndDate = (start: string, plan: "monthly" | "3-months" | "6-months" | "yearly") => {
    const sDate = new Date(start);
    if (isNaN(sDate.getTime())) return start;
    if (plan === "monthly") return format(addMonths(sDate, 1), "yyyy-MM-dd");
    if (plan === "3-months") return format(addMonths(sDate, 3), "yyyy-MM-dd");
    if (plan === "6-months") return format(addMonths(sDate, 6), "yyyy-MM-dd");
    if (plan === "yearly") return format(addYears(sDate, 1), "yyyy-MM-dd");
    return start;
  };

  const handleCreateSubscription = async () => {
    if (!selectedMemberId) {
      toast.error("Veuillez sélectionner un membre");
      return;
    }

    const endDate = calculateEndDate(startDate, selectedPlan);
    const price = planPrices[selectedPlan];
    const totalSessions = sessionsType === "limited" ? customSessions : null;

    try {
      await addSubscription.mutateAsync({
        member_id: selectedMemberId,
        plan: selectedPlan,
        start_date: startDate,
        end_date: endDate,
        price,
        total_sessions: totalSessions,
        status: "active",
        record_payment: true,
        payment_method: paymentMethod,
      });

      setShowAddDialog(false);
      setSelectedMemberId("");
    } catch {
      // Handled in mutation hook
    }
  };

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
    key,
    label: planLabels[key],
    price,
    count: subscriptions.filter(s => s.plan === key).length,
  }));

  const filtered = subscriptions.filter(s => {
    const memberName = s.members?.name?.toLowerCase() || "";
    const matchesSearch = memberName.includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Abonnements</h1>
          <p className="text-muted-foreground text-sm mt-1">Gérer les plans, tarifs et renouvellements des membres</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gradient-primary text-primary-foreground shadow-sm">
              <Plus className="h-4 w-4 mr-1.5" /> Nouvel abonnement
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display">Attribuer un abonnement</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-xs text-muted-foreground">Membre</Label>
                <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
                  <SelectTrigger className="mt-1 bg-secondary/50">
                    <SelectValue placeholder="Sélectionner un membre" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map(m => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name} ({m.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Formule</Label>
                <Select value={selectedPlan} onValueChange={(v: any) => setSelectedPlan(v)}>
                  <SelectTrigger className="mt-1 bg-secondary/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Mensuel — 4 000 DA</SelectItem>
                    <SelectItem value="3-months">3 Mois (Trimestre) — 10 000 DA</SelectItem>
                    <SelectItem value="6-months">6 Mois (Semestre) — 18 000 DA</SelectItem>
                    <SelectItem value="yearly">Annuel — 30 000 DA</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Date de début</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="mt-1 bg-secondary/50"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Date d'expiration</Label>
                  <div className="mt-1 h-10 px-3 flex items-center rounded-md border border-border/50 bg-secondary/30 text-xs font-mono text-muted-foreground">
                    {calculateEndDate(startDate, selectedPlan)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Séances</Label>
                  <Select value={sessionsType} onValueChange={(v: any) => setSessionsType(v)}>
                    <SelectTrigger className="mt-1 bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unlimited">Illimitées</SelectItem>
                      <SelectItem value="limited">Nombre fixe</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {sessionsType === "limited" ? (
                  <div>
                    <Label className="text-xs text-muted-foreground">Nombre de séances</Label>
                    <Input
                      type="number"
                      min={1}
                      value={customSessions}
                      onChange={e => setCustomSessions(Number(e.target.value))}
                      className="mt-1 bg-secondary/50"
                    />
                  </div>
                ) : (
                  <div>
                    <Label className="text-xs text-muted-foreground">Paiement</Label>
                    <Select value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                      <SelectTrigger className="mt-1 bg-secondary/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Espèces</SelectItem>
                        <SelectItem value="card">Carte bancaire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">Montant à encaisser :</span>
                <span className="text-base font-bold text-primary">{formatDZDFn(planPrices[selectedPlan])}</span>
              </div>

              <Button
                className="w-full gradient-primary text-primary-foreground"
                onClick={handleCreateSubscription}
                disabled={addSubscription.isPending}
              >
                {addSubscription.isPending ? "Activation..." : "Valider l'abonnement & Paiement"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Plan stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan, i) => (
          <motion.div key={plan.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.12 }} className="stat-card text-center">
            <p className="text-sm text-muted-foreground">{plan.label}</p>
            <p className="text-3xl font-display font-bold text-foreground mt-1">{formatDZDFn(plan.price)}</p>
            <p className="text-xs text-primary mt-2 font-medium">{plan.count} abonnements</p>
          </motion.div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom de membre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-secondary/50 border-border/50"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[170px] bg-secondary/50">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="active">Actif</SelectItem>
            <SelectItem value="expiring">Expire bientôt</SelectItem>
            <SelectItem value="expired">Expiré</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="glass-card rounded-xl overflow-hidden border border-border/50">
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
              {filtered.map(s => {
                const end = new Date(s.end_date);
                const daysLeft = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400000));
                const sessionPct = s.total_sessions ? Math.min(100, (s.used_sessions / s.total_sessions) * 100) : 0;
                return (
                  <tr key={s.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold shadow-sm">
                          {s.members?.name?.split(" ").map(n => n[0]).join("") ?? "?"}
                        </div>
                        <div>
                          <span className="text-foreground font-medium block">{s.members?.name ?? "Membre inconnu"}</span>
                          {s.members?.email && <span className="text-xs text-muted-foreground">{s.members.email}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-foreground">{planLabels[s.plan] ?? s.plan}</span>
                      <span className="block text-xs text-muted-foreground">{formatDZDFn(s.price)}</span>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className={`${statusBadge(s.status)} text-xs`}>
                        {statusLabel(s.status)}
                      </Badge>
                    </td>
                    <td className="p-4 text-muted-foreground text-xs font-mono">
                      {s.start_date} <br/>→ {s.end_date}
                    </td>
                    <td className="p-4 w-44">
                      {s.total_sessions ? (
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{s.used_sessions} / {s.total_sessions}</span>
                            <span className="text-xs font-semibold">{Math.round(sessionPct)}%</span>
                          </div>
                          <Progress value={sessionPct} className="h-1.5" />
                        </div>
                      ) : (
                        <Badge variant="secondary" className="text-xs bg-secondary/80">Illimité</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`font-semibold text-sm ${daysLeft <= 5 && daysLeft > 0 ? "text-amber-500" : daysLeft === 0 ? "text-destructive" : "text-foreground"}`}>
                        {daysLeft === 0 ? "Expiré" : `${daysLeft} j`}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-muted-foreground">
                    Aucun abonnement trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
