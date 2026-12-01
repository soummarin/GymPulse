import { useState } from "react";
import { useTrainers, useAddTrainer, useUpdateTrainer, useDeleteTrainer, TrainerRow } from "@/hooks/useTrainers";
import { useMembers } from "@/hooks/useMembers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dumbbell, Users, Loader2, Plus, Mail, Phone, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

const Trainers = () => {
  const { data: trainers = [], isLoading: loadingTrainers } = useTrainers();
  const { data: members = [], isLoading: loadingMembers } = useMembers();
  const addTrainer = useAddTrainer();
  const updateTrainer = useUpdateTrainer();
  const deleteTrainer = useDeleteTrainer();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTrainer, setNewTrainer] = useState({ name: "", specialization: "", phone: "", email: "" });

  const [editingTrainer, setEditingTrainer] = useState<TrainerRow | null>(null);
  const [editForm, setEditForm] = useState({ name: "", specialization: "", phone: "", email: "" });

  const isLoading = loadingTrainers || loadingMembers;

  const handleAdd = async () => {
    if (!newTrainer.name || !newTrainer.email) {
      toast.error("Nom et email requis");
      return;
    }
    await addTrainer.mutateAsync(newTrainer);
    setShowAddDialog(false);
    setNewTrainer({ name: "", specialization: "", phone: "", email: "" });
  };

  const openEdit = (t: TrainerRow) => {
    setEditingTrainer(t);
    setEditForm({ name: t.name, specialization: t.specialization, phone: t.phone, email: t.email });
  };

  const handleUpdate = async () => {
    if (!editingTrainer) return;
    if (!editForm.name || !editForm.email) {
      toast.error("Nom et email requis");
      return;
    }
    await updateTrainer.mutateAsync({ id: editingTrainer.id, data: editForm });
    setEditingTrainer(null);
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Coachs</h1>
          <p className="text-muted-foreground text-sm mt-1">{trainers.length} coachs enregistrés</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button size="sm" className="gradient-primary text-primary-foreground">
              <Plus className="h-4 w-4 mr-1" /> Ajouter un coach
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle className="font-display">Nouveau coach</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="col-span-2">
                <Label className="text-muted-foreground text-xs">Nom complet</Label>
                <Input placeholder="Ahmed Benali" value={newTrainer.name} onChange={e => setNewTrainer(p => ({ ...p, name: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
              <div className="col-span-2">
                <Label className="text-muted-foreground text-xs">Spécialisation</Label>
                <Input placeholder="Musculation, HIIT, Yoga..." value={newTrainer.specialization} onChange={e => setNewTrainer(p => ({ ...p, specialization: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Email</Label>
                <Input type="email" placeholder="coach@gym.dz" value={newTrainer.email} onChange={e => setNewTrainer(p => ({ ...p, email: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Téléphone</Label>
                <Input placeholder="+213 5XX XX XX XX" value={newTrainer.phone} onChange={e => setNewTrainer(p => ({ ...p, phone: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
            </div>
            <Button className="gradient-primary text-primary-foreground mt-2 w-full" onClick={handleAdd} disabled={addTrainer.isPending}>
              {addTrainer.isPending ? "Ajout en cours..." : "Ajouter le coach"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Trainer Dialog */}
      <Dialog open={!!editingTrainer} onOpenChange={(open) => !open && setEditingTrainer(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle className="font-display">Modifier le coach</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="col-span-2">
              <Label className="text-muted-foreground text-xs">Nom complet</Label>
              <Input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} className="mt-1 bg-secondary/50" />
            </div>
            <div className="col-span-2">
              <Label className="text-muted-foreground text-xs">Spécialisation</Label>
              <Input value={editForm.specialization} onChange={e => setEditForm(p => ({ ...p, specialization: e.target.value }))} className="mt-1 bg-secondary/50" />
            </div>
            <div>
              <Label className="text-muted-foreground text-xs">Email</Label>
              <Input type="email" value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} className="mt-1 bg-secondary/50" />
            </div>
            <div>
              <Label className="text-muted-foreground text-xs">Téléphone</Label>
              <Input value={editForm.phone} onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))} className="mt-1 bg-secondary/50" />
            </div>
          </div>
          <Button className="gradient-primary text-primary-foreground mt-2 w-full" onClick={handleUpdate} disabled={updateTrainer.isPending}>
            {updateTrainer.isPending ? "Mise à jour..." : "Enregistrer"}
          </Button>
        </DialogContent>
      </Dialog>

      {trainers.length === 0 && (
        <div className="glass-card rounded-xl p-8 text-center">
          <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4 opacity-60">
            <Dumbbell className="h-8 w-8 text-primary-foreground" />
          </div>
          <p className="text-foreground font-semibold mb-1">Aucun coach enregistré</p>
          <p className="text-muted-foreground text-sm">Ajoutez votre premier coach en cliquant sur le bouton ci-dessus.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainers.map(t => {
          const assignedMembers = members.filter(m => m.trainer_id === t.id);
          return (
            <div
              key={t.id}
              className="glass-card rounded-xl p-5 space-y-4 hover:border-primary/30 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg glow-primary shrink-0">
                  {t.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{t.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.specialization || "Général"}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => openEdit(t)} title="Modifier">
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => deleteTrainer.mutate(t.id)}
                    disabled={deleteTrainer.isPending}
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-2 text-xs flex-wrap">
                {t.specialization && (
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    <Dumbbell className="h-3 w-3 mr-1" />{t.specialization.split(" ")[0]}
                  </Badge>
                )}
                <Badge variant="outline" className="bg-info/10 text-info border-info/20">
                  <Users className="h-3 w-3 mr-1" />{assignedMembers.length} membres
                </Badge>
              </div>

              <div className="space-y-1.5">
                {t.email && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail className="h-3 w-3 shrink-0" /><span className="truncate">{t.email}</span>
                  </div>
                )}
                {t.phone && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="h-3 w-3 shrink-0" /><span>{t.phone}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border/50 pt-3">
                <p className="text-xs text-muted-foreground mb-2">Membres assignés</p>
                <div className="flex flex-wrap gap-1.5">
                  {assignedMembers.slice(0, 5).map(m => (
                    <span key={m.id} className="text-xs bg-secondary/60 text-foreground px-2 py-1 rounded-md">{m.name.split(" ")[0]}</span>
                  ))}
                  {assignedMembers.length > 5 && <span className="text-xs text-muted-foreground px-2 py-1">+{assignedMembers.length - 5}</span>}
                  {assignedMembers.length === 0 && <span className="text-xs text-muted-foreground">Aucun membre assigné</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Trainers;
