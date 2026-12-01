import { useState } from "react";
import { Wallet, Banknote, Receipt, Loader2, FileText, Plus, Search, Trash2 } from "lucide-react";
import { usePayments, useAddPayment, useDeletePayment } from "@/hooks/usePayments";
import { useMembers } from "@/hooks/useMembers";
import { formatDZD } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateInvoicePDF } from "@/lib/invoice";
import { format } from "date-fns";
import { toast } from "sonner";

const Payments = () => {
  const { data: payments = [], isLoading } = usePayments();
  const { data: members = [] } = useMembers();
  const addPayment = useAddPayment();
  const deletePayment = useDeletePayment();

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState<"all" | "cash" | "card">("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newPayment, setNewPayment] = useState({
    member_id: "", amount: "", method: "cash" as "cash" | "card", description: "Abonnement mensuel"
  });

  const totalRevenue = payments.reduce((s, p) => s + Number(p.amount), 0);
  const cardRevenue = payments.filter(p => p.method === "card").reduce((s, p) => s + Number(p.amount), 0);
  const cashRevenue = payments.filter(p => p.method === "cash").reduce((s, p) => s + Number(p.amount), 0);

  const filtered = payments.filter(p => {
    const memberName = p.members?.name?.toLowerCase() || "";
    const desc = p.description.toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch = memberName.includes(q) || desc.includes(q);
    const matchesMethod = methodFilter === "all" || p.method === methodFilter;
    return matchesSearch && matchesMethod;
  });

  const handleAdd = async () => {
    if (!newPayment.member_id || !newPayment.amount) {
      toast.error("Membre et montant requis");
      return;
    }
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const amountNum = Number(newPayment.amount);

    await addPayment.mutateAsync({
      member_id: newPayment.member_id,
      amount: amountNum,
      method: newPayment.method,
      description: newPayment.description,
      date: todayStr,
    });

    if (localStorage.getItem("gympulse_pref_autoprint") === "true") {
      const member = members.find(m => m.id === newPayment.member_id);
      generateInvoicePDF({
        memberName: member?.name ?? "Membre",
        date: todayStr,
        amount: amountNum,
        method: newPayment.method,
        description: newPayment.description,
      });
    }

    setShowAddDialog(false);
    setNewPayment({ member_id: "", amount: "", method: "cash", description: "Abonnement mensuel" });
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
          <h1 className="text-2xl font-display font-bold text-foreground">Paiements</h1>
          <p className="text-muted-foreground text-sm mt-1">Suivi des revenus et historique des paiements</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button size="sm" className="gradient-primary text-primary-foreground">
              <Plus className="h-4 w-4 mr-1" /> Enregistrer paiement
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-display">Nouveau paiement</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 pt-2">
              <div>
                <Label className="text-muted-foreground text-xs">Membre</Label>
                <Select value={newPayment.member_id} onValueChange={v => setNewPayment(p => ({ ...p, member_id: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Sélectionner un membre" /></SelectTrigger>
                  <SelectContent>
                    {members.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Montant (DA)</Label>
                <Input type="number" placeholder="4000" value={newPayment.amount} onChange={e => setNewPayment(p => ({ ...p, amount: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Méthode</Label>
                <Select value={newPayment.method} onValueChange={(v: "cash" | "card") => setNewPayment(p => ({ ...p, method: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Espèces</SelectItem>
                    <SelectItem value="card">Carte bancaire</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Description</Label>
                <Input value={newPayment.description} onChange={e => setNewPayment(p => ({ ...p, description: e.target.value }))} className="mt-1 bg-secondary/50" />
              </div>
              <Button className="gradient-primary text-primary-foreground w-full" onClick={handleAdd} disabled={addPayment.isPending}>
                {addPayment.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Revenu Total" value={formatDZD(totalRevenue)} icon={Wallet} />
        <StatCard title="Paiements Carte" value={formatDZD(cardRevenue)} icon={Receipt} />
        <StatCard title="Paiements Espèces" value={formatDZD(cashRevenue)} icon={Banknote} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par membre ou description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-secondary/50 border-border/50"
          />
        </div>
        <Select value={methodFilter} onValueChange={(v: "all" | "cash" | "card") => setMethodFilter(v)}>
          <SelectTrigger className="w-[170px] bg-secondary/50">
            <SelectValue placeholder="Méthode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes méthodes</SelectItem>
            <SelectItem value="cash">Espèces</SelectItem>
            <SelectItem value="card">Carte bancaire</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground">
                <th className="text-left p-4 font-medium">Membre</th>
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Montant</th>
                <th className="text-left p-4 font-medium">Méthode</th>
                <th className="text-left p-4 font-medium">Description</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors">
                  <td className="p-4 text-foreground font-medium">{p.members?.name ?? "—"}</td>
                  <td className="p-4 text-muted-foreground">{p.date}</td>
                  <td className="p-4 text-foreground font-semibold">{formatDZD(Number(p.amount))}</td>
                  <td className="p-4">
                    <Badge variant="outline" className={p.method === "card" ? "bg-info/10 text-info border-info/20" : "bg-success/10 text-success border-success/20"}>
                      {p.method === "cash" ? "Espèces" : "Carte"}
                    </Badge>
                  </td>
                  <td className="p-4 text-muted-foreground">{p.description}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-primary h-7"
                        onClick={() => generateInvoicePDF({
                          memberName: p.members?.name ?? "Membre",
                          date: p.date,
                          amount: Number(p.amount),
                          method: p.method,
                          description: p.description,
                        })}
                      >
                        <FileText className="h-3.5 w-3.5 mr-1" /> PDF
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => deletePayment.mutate(p.id)}
                        disabled={deletePayment.isPending}
                        title="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center p-8 text-muted-foreground">Aucun paiement trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Payments;
