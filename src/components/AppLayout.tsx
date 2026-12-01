import { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLocation, Link } from "react-router-dom";
import { Bell, ChevronRight, RotateCcw, Sparkles } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { resetDemoDatabase } from "@/lib/demo-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div
        className="absolute rounded-full blur-3xl opacity-[0.07] animate-float-slow"
        style={{
          width: "600px",
          height: "600px",
          top: "-120px",
          right: "-100px",
          background: "radial-gradient(circle, hsl(271 80% 64%), hsl(250 80% 55%))",
        }}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-[0.06] animate-float-medium"
        style={{
          width: "500px",
          height: "500px",
          bottom: "-100px",
          left: "-80px",
          background: "radial-gradient(circle, hsl(217 91% 55%), hsl(200 90% 48%))",
        }}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-[0.04] animate-float-fast"
        style={{
          width: "400px",
          height: "400px",
          top: "40%",
          left: "40%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, hsl(239 84% 67%), hsl(260 70% 55%))",
        }}
      />
    </div>
  );
}

const pageTitles: Record<string, { title: string; parent?: { label: string; url: string } }> = {
  "/": { title: "Tableau de bord" },
  "/members": { title: "Membres" },
  "/subscriptions": { title: "Abonnements" },
  "/classes": { title: "Planning des cours" },
  "/attendance": { title: "Pointage & Présences" },
  "/payments": { title: "Paiements & Facturation" },
  "/trainers": { title: "Coachs" },
  "/notifications": { title: "Centre de notifications" },
  "/profile": { title: "Profil & Paramètres de l'établissement" },
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { data: notifications = [] } = useNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;
  const { user, isDemo } = useAuth();
  const queryClient = useQueryClient();
  const [adminNameOverride, setAdminNameOverride] = useState<string | null>(() =>
    localStorage.getItem("gympulse_admin_name")
  );

  const handleResetDemo = () => {
    resetDemoDatabase();
    queryClient.invalidateQueries();
    toast.success("Données de démonstration réinitialisées !");
  };

  useEffect(() => {
    const syncName = () => {
      setAdminNameOverride(localStorage.getItem("gympulse_admin_name"));
    };
    window.addEventListener("gympulse:profile-updated", syncName);
    return () => window.removeEventListener("gympulse:profile-updated", syncName);
  }, []);

  const getPageMeta = () => {
    if (pageTitles[location.pathname]) {
      return pageTitles[location.pathname];
    }
    if (location.pathname.startsWith("/members/")) {
      return { title: "Fiche Membre", parent: { label: "Membres", url: "/members" } };
    }
    return { title: "GymPulse" };
  };

  const currentMeta = getPageMeta();
  const userDisplayName =
    adminNameOverride ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Admin";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full relative bg-background text-foreground">
        <AnimatedBackground />
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 relative z-10">
          <header className="h-14 flex items-center justify-between border-b border-border/50 px-4 shrink-0 bg-background/60 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
              <div className="h-4 w-[1px] bg-border/60 hidden sm:block" />
              <nav className="flex items-center gap-1.5 text-xs sm:text-sm">
                {currentMeta.parent ? (
                  <>
                    <Link to={currentMeta.parent.url} className="text-muted-foreground hover:text-foreground transition-colors">
                      {currentMeta.parent.label}
                    </Link>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    <span className="font-semibold text-foreground">{currentMeta.title}</span>
                  </>
                ) : (
                  <span className="font-semibold text-foreground">{currentMeta.title}</span>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              {isDemo && (
                <div className="hidden md:flex items-center gap-1.5 mr-1">
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/25 text-[11px] font-medium">
                    <Sparkles className="h-3 w-3 mr-1" /> Mode Démo
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-primary"
                    onClick={handleResetDemo}
                    title="Réinitialiser les données de démo"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}

              <Link to="/notifications">
                <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-pulse ring-2 ring-background" />
                  )}
                  <span className="sr-only">Notifications</span>
                </Button>
              </Link>

              <ThemeToggle />

              {user && (
                <Link
                  to="/profile"
                  className="flex items-center gap-2 pl-2 border-l border-border/50 text-xs text-muted-foreground hover:text-foreground transition-colors py-1 px-1.5 rounded-lg hover:bg-secondary/40"
                  title="Voir le profil administrateur"
                >
                  <div className="h-6 w-6 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground shadow-sm">
                    {userDisplayName.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="truncate max-w-[130px] font-medium hidden sm:inline-block">
                    {userDisplayName}
                  </span>
                </Link>
              )}
            </div>
          </header>
          <main className="flex-1 overflow-auto scrollbar-thin">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
