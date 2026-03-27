import { motion } from "framer-motion";
import { useNotifications, useMarkNotificationRead, useMarkAllRead, NotificationRow } from "@/hooks/useNotifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Check, Loader2 } from "lucide-react";

const Notifications = () => {
  const { data: notifs = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllRead();

  const typeStyle: Record<string, string> = {
    warning: "bg-warning/10 text-warning border-warning/20",
    danger: "bg-destructive/10 text-destructive border-destructive/20",
    info: "bg-info/10 text-info border-info/20",
  };
  const typeLabel = (t: string) => t === "warning" ? "Attention" : t === "danger" ? "Urgent" : "Info";

  const unreadCount = notifs.filter(n => !n.read).length;

  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">{unreadCount} non lues</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
            <Check className="h-4 w-4 mr-1" /> Tout marquer lu
          </Button>
        )}
      </motion.div>

      <div className="space-y-3">
        {notifs.map((n: NotificationRow, i: number) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className={`glass-card rounded-xl p-4 flex items-center gap-3 transition-all ${!n.read ? "border-primary/20" : "opacity-60"}`}>
            <Bell className={`h-4 w-4 shrink-0 ${!n.read ? "text-primary" : "text-muted-foreground"}`} />
            <Badge variant="outline" className={`${typeStyle[n.type]} text-xs shrink-0`}>{typeLabel(n.type)}</Badge>
            <span className="text-sm text-foreground flex-1">{n.message}</span>
            <span className="text-xs text-muted-foreground shrink-0">{n.date}</span>
            {!n.read && (
              <Button variant="ghost" size="sm" className="text-xs shrink-0" onClick={() => markRead.mutate(n.id)} disabled={markRead.isPending}>
                Marquer lu
              </Button>
            )}
          </motion.div>
        ))}
        {notifs.length === 0 && (
          <div className="glass-card rounded-xl p-8 text-center">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Aucune notification</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
