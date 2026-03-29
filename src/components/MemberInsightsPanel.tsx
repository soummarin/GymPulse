import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Activity, Flame, AlertTriangle, Zap } from "lucide-react";
import { getMemberInsights, MemberWithRelations } from "@/hooks/useMembers";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface MemberInsightsPanelProps {
  member: MemberWithRelations;
}

export function MemberInsightsPanel({ member }: MemberInsightsPanelProps) {
  const insights = getMemberInsights(member);
  const TrendIcon = insights.trend === "increasing" ? TrendingUp : insights.trend === "decreasing" ? TrendingDown : Minus;

  const riskColors = {
    low: "bg-success/10 text-success border-success/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    high: "bg-destructive/10 text-destructive border-destructive/20",
  };
  const riskLabels = { low: "Risque faible", medium: "Risque moyen", high: "Risque élevé" };
  const trendLabels = { increasing: "En hausse", decreasing: "En baisse", stable: "Stable" };

  const activeSub = member.subscriptions?.[0];

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="glass-card rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-foreground flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Analyse du membre
        </h3>
        <Badge variant="outline" className={`${riskColors[insights.riskLevel]} border`}>
          {insights.riskLevel === "low" ? <Flame className="h-3 w-3 mr-1" /> : insights.riskLevel === "high" ? <AlertTriangle className="h-3 w-3 mr-1" /> : <Zap className="h-3 w-3 mr-1" />}
          {riskLabels[insights.riskLevel]}
        </Badge>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-muted-foreground">Score de régularité</span>
          <span className="text-sm font-semibold text-foreground">{insights.consistencyScore}%</span>
        </div>
        <Progress value={insights.consistencyScore} className="h-2" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-secondary/50 rounded-lg p-3 text-center">
          <p className="text-2xl font-display font-bold text-foreground">{insights.thisWeekAttendance}</p>
          <p className="text-xs text-muted-foreground">Cette semaine</p>
        </div>
        <div className="bg-secondary/50 rounded-lg p-3 text-center">
          <p className="text-2xl font-display font-bold text-foreground">{insights.thisMonthAttendance}</p>
          <p className="text-xs text-muted-foreground">Ce mois</p>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-secondary/30 rounded-lg p-3">
        <TrendIcon className={`h-4 w-4 ${insights.trend === "increasing" ? "text-success" : insights.trend === "decreasing" ? "text-destructive" : "text-muted-foreground"}`} />
        <span className="text-sm text-foreground">{trendLabels[insights.trend as keyof typeof trendLabels]}</span>
        <span className="text-xs text-muted-foreground ml-auto">vs mois dernier: {insights.lastMonthAttendance} visites</span>
      </div>

      <div className="border-t border-border/50 pt-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-muted-foreground">Jours restants</span>
          <span className={`font-semibold ${insights.daysRemaining <= 5 ? "text-warning" : insights.daysRemaining === 0 ? "text-destructive" : "text-foreground"}`}>
            {insights.daysRemaining}
          </span>
        </div>
        {activeSub?.total_sessions && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Séances utilisées</span>
            <span className="text-foreground font-semibold">{activeSub.used_sessions} / {activeSub.total_sessions}</span>
          </div>
        )}
      </div>

      <div className={`rounded-lg p-3 text-sm font-medium text-center ${riskColors[insights.riskLevel]}`}>
        {insights.message}
      </div>
    </motion.div>
  );
}
