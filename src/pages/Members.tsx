import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Download, Users as UsersIcon, Eye, Loader2 } from "lucide-react";
import { useMembers, getMemberInsights, useAddMember, MemberWithRelations } from "@/hooks/useMembers";
import { useTrainers } from "@/hooks/useTrainers";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MemberInsightsPanel } from "@/components/MemberInsightsPanel";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

const Members = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [trainerFilter, setTrainerFilter] = useState<string>("all");
  const [selectedMember, setSelectedMember] = useState<MemberWithRelations | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const navigate = useNavigate();

  const { data: members = [], isLoading } = useMembers();
  const { data: trainers = [] } = useTrainers();
  const addMember = useAddMember();

  const [newMember, setNewMember] = useState({ name: "", email: "", phone: "", age: "", gender: "male" as const, fitness_goal: "", trainer_id: "" });

  const handleAddMember = async () => {
    if (!newMember.name || !newMember.email) { toast.error("Nom et email requis"); return; }
    await addMember.mutateAsync({
      name: newMember.name, email: newMember.email, phone: newMember.phone,
      age: Number(newMember.age) || 18, gender: newMember.gender, fitness_goal: newMember.fitness_goal,
      join_date: format(new Date(), "yyyy-MM-dd"),
      trainer_id: newMember.trainer_id || null,
    });
    setShowAddDialog(false);
    setNewMember({ name: "", email: "", phone: "", age: "", gender: "male", fitness_goal: "", trainer_id: "" });
  };

  const filtered = members.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase());
    const activeSub = m.subscriptions?.[0];
    const matchesStatus = statusFilter === "all" || activeSub?.status === statusFilter;
    const matchesTrainer = trainerFilter === "all" || m.trainer_id === trainerFilter;
    return matchesSearch && matchesStatus && matchesTrainer;
  });

  const exportCSV = () => {
    const headers = "Nom,Email,Téléphone,Âge,Genre,Objectif\n";
    const rows = filtered.map(m => `${m.name},${m.email},${m.phone},${m.age},${m.gender},${m.fitness_goal}`).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "membres.csv"; a.click();
    toast.success("Liste des membres exportée");
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "bg-success/10 text-success border-success/20",
      expiring: "bg-warning/10 text-warning border-warning/20",
      expired: "bg-destructive/10 text-destructive border-destructive/20",
    };
    return styles[status] || "";
  };

  const statusLabel = (s: string) => s === "active" ? "Actif" : s === "expiring" ? "Expire bientôt" : "Expiré";

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Membres</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} membres trouvés</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-4 w-4 mr-1" /> Exporter</Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="gradient-primary text-primary-foreground"><Plus className="h-4 w-4 mr-1" /> Ajouter</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader><DialogTitle className="font-display">Nouveau membre</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div><Label className="text-muted-foreground text-xs">Nom</Label><Input placeholder="Nom complet" value={newMember.name} onChange={e => setNewMember(p => ({...p, name: e.target.value}))} /></div>
                <div><Label className="text-muted-foreground text-xs">Email</Label><Input placeholder="Email" value={newMember.email} onChange={e => setNewMember(p => ({...p, email: e.target.value}))} /></div>
                <div><Label className="text-muted-foreground text-xs">Téléphone</Label><Input placeholder="+213 5XX XX XX XX" value={newMember.phone} onChange={e => setNewMember(p => ({...p, phone: e.target.value}))} /></div>
                <div><Label className="text-muted-foreground text-xs">Âge</Label><Input placeholder="Âge" type="number" value={newMember.age} onChange={e => setNewMember(p => ({...p, age: e.target.value}))} /></div>
                <div><Label className="text-muted-foreground text-xs">Genre</Label>
                  <Select value={newMember.gender} onValueChange={(v: "male"|"female"|"other") => setNewMember(p => ({...p, gender: v}))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="male">Homme</SelectItem><SelectItem value="female">Femme</SelectItem><SelectItem value="other">Autre</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label className="text-muted-foreground text-xs">Objectif</Label>
                  <Select value={newMember.fitness_goal} onValueChange={v => setNewMember(p => ({...p, fitness_goal: v}))}>
                    <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Perte de poids">Perte de poids</SelectItem>
                      <SelectItem value="Prise de masse">Prise de masse</SelectItem>
                      <SelectItem value="Remise en forme">Remise en forme</SelectItem>
                      <SelectItem value="Souplesse">Souplesse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="gradient-primary text-primary-foreground mt-2" onClick={handleAddMember} disabled={addMember.isPending}>
                {addMember.isPending ? "Ajout en cours..." : "Ajouter le membre"}
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher un membre..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-secondary/50 border-border/50" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px] bg-secondary/50"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="active">Actif</SelectItem>
            <SelectItem value="expiring">Expire bientôt</SelectItem>
            <SelectItem value="expired">Expiré</SelectItem>
          </SelectContent>
        </Select>
        <Select value={trainerFilter} onValueChange={setTrainerFilter}>
          <SelectTrigger className="w-[180px] bg-secondary/50"><SelectValue placeholder="Coach" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les coachs</SelectItem>
            {trainers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {filtered.map((m, i) => {
              const insights = getMemberInsights(m);
              const activeSub = m.subscriptions?.[0];
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.03 }}
                  className={`glass-card rounded-xl p-4 cursor-pointer transition-all hover:border-primary/30 ${selectedMember?.id === m.id ? "border-primary/50 glow-primary" : ""}`}
                  onClick={() => setSelectedMember(m)}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                      {m.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground truncate">{m.name}</p>
                        {activeSub && <Badge variant="outline" className={`${statusBadge(activeSub.status)} text-xs`}>{statusLabel(activeSub.status)}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{m.email} · {m.fitness_goal}</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{insights.thisMonthAttendance} visites/mois</span>
                      <span className={`font-medium ${insights.consistencyScore >= 70 ? "text-success" : insights.consistencyScore >= 40 ? "text-warning" : "text-destructive"}`}>
                        {insights.consistencyScore}%
                      </span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); navigate(`/members/${m.id}`); }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="glass-card rounded-xl p-8 text-center">
              <UsersIcon className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Aucun membre trouvé</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {selectedMember ? (
            <>
              <MemberInsightsPanel member={selectedMember} />
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-xl p-5">
                <h3 className="font-display font-semibold text-foreground text-sm mb-3">Évolution du poids</h3>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={selectedMember.weight_history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 15%, 18%)" />
                    <XAxis dataKey="date" stroke="hsl(215, 12%, 52%)" fontSize={10} tickFormatter={v => v.slice(5)} />
                    <YAxis stroke="hsl(215, 12%, 52%)" fontSize={10} domain={["auto", "auto"]} />
                    <Tooltip contentStyle={{ background: "hsl(225, 20%, 11%)", border: "1px solid hsl(225, 15%, 18%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
                    <Line type="monotone" dataKey="weight" stroke="hsl(160, 84%, 39%)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
            </>
          ) : (
            <div className="glass-card rounded-xl p-8 text-center">
              <UsersIcon className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Sélectionnez un membre pour voir ses détails</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Members;
