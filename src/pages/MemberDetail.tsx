import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Edit2,
  Save,
  X,
  Phone,
  Mail,
  Target,
  Calendar,
  CreditCard,
  Weight,
  Loader2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { useMember, getMemberInsights, useUpdateMember, useDeleteMember, useAddWeightEntry } from "@/hooks/useMembers";
import { useTrainers } from "@/hooks/useTrainers";
import { useAddSubscription } from "@/hooks/useSubscriptions";
import { MemberInsightsPanel } from "@/components/MemberInsightsPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { generateInvoicePDF } from "@/lib/invoice";
import { format, addMonths, addYears } from "date-fns";
import { toast } from "sonner";

const MemberDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: member, isLoading } = useMember(id!);
  const { data: trainers = [] } = useTrainers();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();
  const addWeight = useAddWeightEntry();
  const addSubscription = useAddSubscription();

  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ name: "", phone: "", email: "", age: 0, fitness_goal: "" });
  const [currentDate, setCurrentDate] = useState(new Date());

  // Add Weight Dialog State
  const [showWeightDialog, setShowWeightDialog] = useState(false);
  const [newWeight, setNewWeight] = useState("");
  const [weightDate, setWeightDate] = useState(format(new Date(), "yyyy-MM-dd"));

  // Renew Subscription Dialog State
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [renewPlan, setRenewPlan] = useState<"monthly" | "3-months" | "6-months" | "yearly">("monthly");
  const [renewStartDate, setRenewStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [renewPaymentMethod, setRenewPaymentMethod] = useState<"cash" | "card">("cash");

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  if (!member) return (
    <div className="p-6 text-center">
      <p className="text-muted-foreground">Membre non trouvé</p>
      <Button variant="outline" className="mt-4" onClick={() => navigate("/members")}>Retour aux membres</Button>
    </div>
  );

  const insights = getMemberInsights(member);
  const activeSub = member.subscriptions?.[0];
  const trainer = trainers.find(t => t.id === member.trainer_id);

  const statusBadge = (s: string) => {
    const m: Record<string, string> = {
      active: "bg-success/10 text-success border-success/20",
      expiring: "bg-warning/10 text-warning border-warning/20",
      expired: "bg-destructive/10 text-destructive border-destructive/20",
    };
    return m[s] || "";
  };

  const startEditing = () => {
    setEditData({ name: member.name, phone: member.phone, email: member.email, age: member.age, fitness_goal: member.fitness_goal });
    setEditing(true);
  };

  const handleSave = async () => {
    await updateMember.mutateAsync({ id: member.id, data: editData });
    setEditing(false);
  };

  const handleAddWeight = async () => {
    if (!newWeight || isNaN(Number(newWeight))) {
      toast.error("Veuillez entrer un poids valide en kg");
      return;
    }
    await addWeight.mutateAsync({
      memberId: member.id,
      weight: Number(newWeight),
      date: weightDate,
    });
    setShowWeightDialog(false);
    setNewWeight("");
  };

  const planPrices: Record<string, number> = {
    monthly: 4000,
    "3-months": 10000,
    "6-months": 18000,
    yearly: 30000,
  };

  const handleRenewSubscription = async () => {
    const sDate = new Date(renewStartDate);
    let endDate = renewStartDate;
    if (renewPlan === "monthly") endDate = format(addMonths(sDate, 1), "yyyy-MM-dd");
    if (renewPlan === "3-months") endDate = format(addMonths(sDate, 3), "yyyy-MM-dd");
    if (renewPlan === "6-months") endDate = format(addMonths(sDate, 6), "yyyy-MM-dd");
    if (renewPlan === "yearly") endDate = format(addYears(sDate, 1), "yyyy-MM-dd");

    await addSubscription.mutateAsync({
      member_id: member.id,
      plan: renewPlan,
      start_date: renewStartDate,
      end_date: endDate,
      price: planPrices[renewPlan],
      total_sessions: null,
      status: "active",
      record_payment: true,
      payment_method: renewPaymentMethod,
    });
    setShowRenewDialog(false);
  };

  // Build attendance calendar for currentDate
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const attendanceDates = new Set((member.attendance || []).map(a => a.date));

  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), d).toDateString();
    calendarDays.push({ day: d, attended: attendanceDates.has(dateStr), isToday });
  }

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/members")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="h-14 w-14 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-md">
          {member.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold text-foreground">{member.name}</h1>
            {activeSub && <Badge variant="outline" className={`${statusBadge(activeSub.status)}`}>{activeSub.status}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            Membre depuis {member.join_date} · {trainer ? `Coach : ${trainer.name}` : "Aucun coach attitré"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => editing ? handleSave() : startEditing()} disabled={updateMember.isPending}>
            {editing ? <><Save className="h-4 w-4 mr-1" />Sauvegarder</> : <><Edit2 className="h-4 w-4 mr-1" />Modifier</>}
          </Button>
          {editing && (
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              <X className="h-4 w-4" />
            </Button>
          )}
          {!editing && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-card border-border">
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer ce membre ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. Toutes les données de <strong>{member?.name}</strong> seront supprimées (présences, paiements, abonnements).
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={async () => { await deleteMember.mutateAsync(member!.id); navigate("/members"); }}
                  >
                    Supprimer définitivement
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 border border-border/50">
            <h3 className="font-display font-semibold text-foreground mb-4">Informations personnelles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Mail className="h-3 w-3" />Email</Label>
                {editing ? <Input value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1 text-sm font-medium">{member.email}</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Phone className="h-3 w-3" />Téléphone</Label>
                {editing ? <Input value={editData.phone} onChange={e => setEditData({ ...editData, phone: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1 text-sm font-medium">{member.phone}</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Âge</Label>
                {editing ? <Input type="number" value={editData.age} onChange={e => setEditData({ ...editData, age: +e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1 text-sm font-medium">{member.age} ans</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Target className="h-3 w-3" />Objectif</Label>
                {editing ? <Input value={editData.fitness_goal} onChange={e => setEditData({ ...editData, fitness_goal: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1 text-sm font-medium">{member.fitness_goal}</p>}
              </div>
            </div>
          </motion.div>

          <Tabs defaultValue="attendance" className="space-y-4">
            <TabsList className="bg-secondary/50 border border-border/50">
              <TabsTrigger value="attendance" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <Calendar className="h-4 w-4 mr-1.5" /> Présence
              </TabsTrigger>
              <TabsTrigger value="payments" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <CreditCard className="h-4 w-4 mr-1.5" /> Paiements & Reçus
              </TabsTrigger>
              <TabsTrigger value="progress" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <Weight className="h-4 w-4 mr-1.5" /> Suivi de Poids
              </TabsTrigger>
            </TabsList>

            <TabsContent value="attendance">
              <div className="glass-card rounded-xl p-5 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-semibold text-foreground">
                    Calendrier de présence
                  </h3>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={prevMonth}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium min-w-[120px] text-center capitalize">
                      {currentDate.toLocaleString("fr-FR", { month: "long", year: "numeric" })}
                    </span>
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={nextMonth}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {insights.thisMonthAttendance} visites ce mois sur {activeSub?.total_sessions ?? "∞"} séances
                </p>
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"].map(d => (
                    <div key={d} className="text-muted-foreground font-medium py-1">{d}</div>
                  ))}
                  {calendarDays.map((day, i) => (
                    <div
                      key={i}
                      className={`aspect-square flex items-center justify-center rounded-md text-xs font-medium transition-colors ${
                        !day ? "" :
                        day.attended && day.isToday ? "gradient-primary text-primary-foreground glow-primary font-bold" :
                        day.attended ? "bg-primary/20 text-primary font-semibold" :
                        day.isToday ? "border border-primary/50 text-foreground font-semibold" :
                        "text-muted-foreground hover:bg-secondary/50"
                      }`}
                    >
                      {day?.day}
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="payments">
              <div className="glass-card rounded-xl overflow-hidden border border-border/50">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 text-muted-foreground">
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Montant</th>
                      <th className="text-left p-4 font-medium">Méthode</th>
                      <th className="text-left p-4 font-medium">Description</th>
                      <th className="text-right p-4 font-medium">Facture</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(member.payments || []).map(p => (
                      <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors">
                        <td className="p-4 text-muted-foreground text-xs font-mono">{p.date}</td>
                        <td className="p-4 text-foreground font-semibold">{Number(p.amount).toLocaleString("fr-DZ")} DA</td>
                        <td className="p-4">
                          <Badge variant="outline" className={p.method === "card" ? "bg-info/10 text-info border-info/20" : "bg-success/10 text-success border-success/20"}>
                            {p.method === "cash" ? "Espèces" : "Carte"}
                          </Badge>
                        </td>
                        <td className="p-4 text-muted-foreground">{p.description}</td>
                        <td className="p-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs text-primary hover:text-primary hover:bg-primary/10"
                            onClick={() => generateInvoicePDF({
                              memberName: member.name,
                              date: p.date,
                              amount: Number(p.amount),
                              method: p.method,
                              description: p.description,
                            })}
                          >
                            <FileText className="h-3.5 w-3.5 mr-1" /> Reçu PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {(member.payments || []).length === 0 && (
                      <tr><td colSpan={5} className="text-center p-6 text-muted-foreground">Aucun historique de paiement</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="progress">
              <div className="glass-card rounded-xl p-5 border border-border/50">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display font-semibold text-foreground">Évolution du poids (kg)</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Suivi corporel au fil du temps</p>
                  </div>
                  <Dialog open={showWeightDialog} onOpenChange={setShowWeightDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="text-xs">
                        <Plus className="h-3.5 w-3.5 mr-1" /> Nouvelle pesée
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-border max-w-xs">
                      <DialogHeader>
                        <DialogTitle className="font-display">Enregistrer une pesée</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-3 pt-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Poids (kg)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="Ex: 75.5"
                            value={newWeight}
                            onChange={e => setNewWeight(e.target.value)}
                            className="mt-1 bg-secondary/50"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Date</Label>
                          <Input
                            type="date"
                            value={weightDate}
                            onChange={e => setWeightDate(e.target.value)}
                            className="mt-1 bg-secondary/50"
                          />
                        </div>
                        <Button
                          className="w-full gradient-primary text-primary-foreground mt-2"
                          onClick={handleAddWeight}
                          disabled={addWeight.isPending}
                        >
                          {addWeight.isPending ? "Enregistrement..." : "Enregistrer la mesure"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {(member.weight_history || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={member.weight_history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 15%, 18%)" />
                      <XAxis dataKey="date" stroke="hsl(215, 12%, 52%)" fontSize={11} tickFormatter={v => v.slice(5)} />
                      <YAxis stroke="hsl(215, 12%, 52%)" fontSize={11} domain={["auto", "auto"]} unit=" kg" />
                      <Tooltip contentStyle={{ background: "hsl(225, 20%, 11%)", border: "1px solid hsl(225, 15%, 18%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
                      <Line type="monotone" dataKey="weight" stroke="hsl(160, 84%, 39%)" strokeWidth={2.5} dot={{ fill: "hsl(160, 84%, 39%)", r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground text-sm">Aucune pesée enregistrée pour le moment.</p>
                    <Button size="sm" variant="outline" className="mt-3 text-xs" onClick={() => setShowWeightDialog(true)}>
                      <Plus className="h-3.5 w-3.5 mr-1" /> Ajouter la première pesée
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <MemberInsightsPanel member={member} />

          <div className="glass-card rounded-xl p-5 border border-border/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-foreground text-sm flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" /> Abonnement
              </h3>
              <Dialog open={showRenewDialog} onOpenChange={setShowRenewDialog}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    <RefreshCw className="h-3 w-3 mr-1" /> {activeSub ? "Renouveler" : "Souscrire"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border max-w-sm">
                  <DialogHeader>
                    <DialogTitle className="font-display">Renouveler l'abonnement</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 pt-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Formule</Label>
                      <Select value={renewPlan} onValueChange={(v: any) => setRenewPlan(v)}>
                        <SelectTrigger className="mt-1 bg-secondary/50"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Mensuel (4 000 DA)</SelectItem>
                          <SelectItem value="3-months">3 Mois (10 000 DA)</SelectItem>
                          <SelectItem value="6-months">6 Mois (18 000 DA)</SelectItem>
                          <SelectItem value="yearly">Annuel (30 000 DA)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Date de début</Label>
                      <Input
                        type="date"
                        value={renewStartDate}
                        onChange={e => setRenewStartDate(e.target.value)}
                        className="mt-1 bg-secondary/50"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Moyen de paiement</Label>
                      <Select value={renewPaymentMethod} onValueChange={(v: any) => setRenewPaymentMethod(v)}>
                        <SelectTrigger className="mt-1 bg-secondary/50"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Espèces</SelectItem>
                          <SelectItem value="card">Carte bancaire</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      className="w-full gradient-primary text-primary-foreground mt-3"
                      onClick={handleRenewSubscription}
                      disabled={addSubscription.isPending}
                    >
                      {addSubscription.isPending ? "Activation..." : "Valider le renouvellement"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {activeSub ? (
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="text-foreground font-medium capitalize">{activeSub.plan.replace("-", " ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prix</span>
                  <span className="text-foreground font-semibold">{Number(activeSub.price).toLocaleString("fr-DZ")} DA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Période</span>
                  <span className="text-foreground font-mono text-xs">{activeSub.start_date} → {activeSub.end_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jours restants</span>
                  <span className={`font-bold ${insights.daysRemaining <= 5 ? "text-warning" : "text-success"}`}>
                    {insights.daysRemaining} jours
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 text-xs text-warning flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Aucun abonnement actif pour ce membre.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDetail;
