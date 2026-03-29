import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Edit2, Save, X, Phone, Mail, Target, Calendar, CreditCard, Weight, Loader2, Trash2 } from "lucide-react";
import { useMember, getMemberInsights, useUpdateMember, useDeleteMember } from "@/hooks/useMembers";
import { useTrainers } from "@/hooks/useTrainers";
import { MemberInsightsPanel } from "@/components/MemberInsightsPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const MemberDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: member, isLoading } = useMember(id!);
  const { data: trainers = [] } = useTrainers();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();

  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ name: "", phone: "", email: "", age: 0, fitness_goal: "" });

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  if (!member) return (
    <div className="p-6 text-center">
      <p className="text-muted-foreground">Membre non trouvé</p>
      <Button variant="outline" className="mt-4" onClick={() => navigate("/members")}>Retour</Button>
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

  // Build attendance calendar for current month
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const attendanceDates = new Set((member.attendance || []).map(a => a.date));

  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    calendarDays.push({ day: d, attended: attendanceDates.has(dateStr), isToday: d === now.getDate() });
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/members")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="h-14 w-14 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
          {member.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold text-foreground">{member.name}</h1>
            {activeSub && <Badge variant="outline" className={`${statusBadge(activeSub.status)}`}>{activeSub.status}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            Membre depuis {member.join_date} · {trainer ? `Coach: ${trainer.name}` : "Pas de coach"}
          </p>
        </div>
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
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5">
            <h3 className="font-display font-semibold text-foreground mb-4">Informations personnelles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Mail className="h-3 w-3" />Email</Label>
                {editing ? <Input value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1">{member.email}</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Phone className="h-3 w-3" />Téléphone</Label>
                {editing ? <Input value={editData.phone} onChange={e => setEditData({ ...editData, phone: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1">{member.phone}</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Âge</Label>
                {editing ? <Input type="number" value={editData.age} onChange={e => setEditData({ ...editData, age: +e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1">{member.age} ans</p>}
              </div>
              <div>
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><Target className="h-3 w-3" />Objectif</Label>
                {editing ? <Input value={editData.fitness_goal} onChange={e => setEditData({ ...editData, fitness_goal: e.target.value })} className="mt-1 bg-secondary/50" /> : <p className="text-foreground mt-1">{member.fitness_goal}</p>}
              </div>
            </div>
          </motion.div>

          <Tabs defaultValue="attendance" className="space-y-4">
            <TabsList className="bg-secondary/50 border border-border/50">
              <TabsTrigger value="attendance" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <Calendar className="h-4 w-4 mr-1" /> Présence
              </TabsTrigger>
              <TabsTrigger value="payments" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <CreditCard className="h-4 w-4 mr-1" /> Paiements
              </TabsTrigger>
              <TabsTrigger value="progress" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <Weight className="h-4 w-4 mr-1" /> Progrès
              </TabsTrigger>
            </TabsList>

            <TabsContent value="attendance">
              <div className="glass-card rounded-xl p-5">
                <h3 className="font-display font-semibold text-foreground mb-3">
                  Calendrier de présence — {now.toLocaleString("fr-FR", { month: "long", year: "numeric" })}
                </h3>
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
                        day.attended && day.isToday ? "gradient-primary text-primary-foreground glow-primary" :
                        day.attended ? "bg-primary/20 text-primary" :
                        day.isToday ? "border border-primary/50 text-foreground" :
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
              <div className="glass-card rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 text-muted-foreground">
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Montant</th>
                      <th className="text-left p-4 font-medium">Méthode</th>
                      <th className="text-left p-4 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(member.payments || []).map(p => (
                      <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/20">
                        <td className="p-4 text-muted-foreground">{p.date}</td>
                        <td className="p-4 text-foreground font-semibold">{Number(p.amount).toLocaleString()} DA</td>
                        <td className="p-4"><Badge variant="outline" className={p.method === "card" ? "bg-info/10 text-info border-info/20" : "bg-success/10 text-success border-success/20"}>{p.method === "cash" ? "Espèces" : "Carte"}</Badge></td>
                        <td className="p-4 text-muted-foreground">{p.description}</td>
                      </tr>
                    ))}
                    {(member.payments || []).length === 0 && (
                      <tr><td colSpan={4} className="text-center p-6 text-muted-foreground">Aucun paiement</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="progress">
              <div className="glass-card rounded-xl p-5">
                <h3 className="font-display font-semibold text-foreground mb-4">Évolution du poids (kg)</h3>
                {(member.weight_history || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={member.weight_history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 15%, 18%)" />
                      <XAxis dataKey="date" stroke="hsl(215, 12%, 52%)" fontSize={10} tickFormatter={v => v.slice(5)} />
                      <YAxis stroke="hsl(215, 12%, 52%)" fontSize={10} domain={["auto", "auto"]} />
                      <Tooltip contentStyle={{ background: "hsl(225, 20%, 11%)", border: "1px solid hsl(225, 15%, 18%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
                      <Line type="monotone" dataKey="weight" stroke="hsl(160, 84%, 39%)" strokeWidth={2} dot={{ fill: "hsl(160, 84%, 39%)", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <p className="text-muted-foreground text-sm text-center py-8">Aucune donnée de poids disponible</p>}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <MemberInsightsPanel member={member} />

          {activeSub && (
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-display font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" /> Abonnement
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="text-foreground font-medium capitalize">{activeSub.plan.replace("-", " ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prix</span>
                  <span className="text-foreground font-semibold">{Number(activeSub.price).toLocaleString()} DA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Début</span>
                  <span className="text-foreground">{activeSub.start_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fin</span>
                  <span className="text-foreground">{activeSub.end_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jours restants</span>
                  <span className={`font-bold ${insights.daysRemaining <= 5 ? "text-warning" : "text-success"}`}>{insights.daysRemaining}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberDetail;
