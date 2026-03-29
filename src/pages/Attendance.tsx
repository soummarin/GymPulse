import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarCheck, UserCheck, Loader2, QrCode, CheckCircle2, XCircle } from "lucide-react";
import { useMembers, getMemberInsights } from "@/hooks/useMembers";
import { useCheckIn, useAttendance } from "@/hooks/useAttendance";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

const Attendance = () => {
  const [checkedInToday, setCheckedInToday] = useState<Set<string>>(new Set());
  const { data: members = [], isLoading } = useMembers();
  const checkIn = useCheckIn();

  const today = format(new Date(), "yyyy-MM-dd");

  const activeMembers = members.filter(m => {
    const sub = m.subscriptions?.[0];
    return sub?.status !== "expired";
  });

  const todayAttendance = members.filter(m =>
    m.attendance?.some(a => a.date === today)
  ).length;

  const avgMonthlyVisits = activeMembers.length > 0
    ? Math.round(activeMembers.reduce((sum, m) => sum + getMemberInsights(m).thisMonthAttendance, 0) / activeMembers.length)
    : 0;

  const [qrMemberId, setQrMemberId] = useState("");
  const [qrSuccess, setQrSuccess] = useState<string | null>(null);

  const handleCheckIn = async (id: string, name: string) => {
    try {
      await checkIn.mutateAsync({ memberId: id });
      setCheckedInToday(prev => new Set(prev).add(id));
      setQrSuccess(name);
      setTimeout(() => setQrSuccess(null), 3000);
    } catch (err: any) {
      // Toast error is already handled in the mutation, just prevent crashing
    }
  };

  const handleQRScan = async () => {
    if (!qrMemberId) return;
    const member = members.find(m => m.id === qrMemberId);
    if (member) {
      await handleCheckIn(member.id, member.name);
      setQrMemberId("");
    }
  };

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold text-foreground">Présence</h1>
        <p className="text-muted-foreground text-sm mt-1">Suivre les entrées quotidiennes</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Présents aujourd'hui</p>
          <p className="text-3xl font-display font-bold text-foreground mt-1">{todayAttendance}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Membres actifs</p>
          <p className="text-3xl font-display font-bold text-foreground mt-1">{activeMembers.length}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Moy. visites/mois</p>
          <p className="text-3xl font-display font-bold text-foreground mt-1">{avgMonthlyVisits}</p>
        </div>
      </div>

      {/* QR Simulation Panel */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <QrCode className="h-5 w-5 text-primary" />
          <h3 className="font-display font-semibold text-foreground">Scan d'entrée (Simulation QR)</h3>
        </div>
        <div className="flex items-center gap-3">
          <Select value={qrMemberId} onValueChange={setQrMemberId}>
            <SelectTrigger className="flex-1 bg-secondary/50"><SelectValue placeholder="Sélectionner un membre à pointer..." /></SelectTrigger>
            <SelectContent>
              {activeMembers.map(m => {
                const alreadyIn = checkedInToday.has(m.id) || m.attendance?.some(a => a.date === today);
                const activeSub = m.subscriptions?.[0];
                const noSessionsLeft = activeSub?.total_sessions ? (activeSub.used_sessions || 0) >= activeSub.total_sessions : false;
                const isDisabled = alreadyIn || noSessionsLeft;
                return (
                  <SelectItem key={m.id} value={m.id} disabled={isDisabled}>
                    {m.name}{alreadyIn ? " ✓ (Présent)" : noSessionsLeft ? " ❌ (Séances épuisées)" : ""}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <Button className="gradient-primary text-primary-foreground" onClick={handleQRScan} disabled={!qrMemberId || checkIn.isPending}>
            <QrCode className="h-4 w-4 mr-2" /> Pointer l'entrée
          </Button>
        </div>
        <AnimatePresence>
          {qrSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mt-3 p-3 rounded-lg bg-success/10 border border-success/20 flex items-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              <span className="text-sm text-success font-medium">{qrSuccess} est arrivé(e) ! Bonne séance 💪</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground">
                <th className="text-left p-4 font-medium">Membre</th>
                <th className="text-left p-4 font-medium">Cette semaine</th>
                <th className="text-left p-4 font-medium">Ce mois</th>
                <th className="text-left p-4 font-medium">Séances</th>
                <th className="text-left p-4 font-medium">Aujourd'hui</th>
              </tr>
            </thead>
            <tbody>
              {activeMembers.map(m => {
                const ins = getMemberInsights(m);
                const activeSub = m.subscriptions?.[0];
                const alreadyCheckedIn = checkedInToday.has(m.id) || m.attendance?.some(a => a.date === today);
                const noSessionsLeft = activeSub?.total_sessions ? (activeSub.used_sessions || 0) >= activeSub.total_sessions : false;
                return (
                  <tr key={m.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                          {m.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="text-foreground font-medium">{m.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-foreground">{ins.thisWeekAttendance} visites</td>
                    <td className="p-4 text-foreground">{ins.thisMonthAttendance} visites</td>
                    <td className="p-4 text-muted-foreground">
                      {activeSub?.total_sessions ? (
                        <span className={noSessionsLeft ? "text-destructive font-medium" : ""}>
                          {activeSub.used_sessions || 0} / {activeSub.total_sessions}
                        </span>
                      ) : "Illimité"}
                    </td>
                    <td className="p-4">
                      {alreadyCheckedIn ? (
                        <Badge className="bg-success/10 text-success border-success/20"><UserCheck className="h-3 w-3 mr-1" />Présent</Badge>
                      ) : noSessionsLeft ? (
                        <Badge variant="outline" className="text-destructive border-destructive/20"><XCircle className="h-3 w-3 mr-1" />Épuisé</Badge>
                      ) : (
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => handleCheckIn(m.id, m.name)} disabled={checkIn.isPending}>
                          <CalendarCheck className="h-3 w-3 mr-1" /> Pointer
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {activeMembers.length === 0 && (
                <tr><td colSpan={5} className="text-center p-8 text-muted-foreground">Aucun membre actif</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
