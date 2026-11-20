import { LayoutDashboard, Users, CreditCard, CalendarCheck, Receipt, Dumbbell, Bell, LogOut, CalendarDays, UserCircle } from "lucide-react";
import logo from "@/images/logo.jpg";
import { NavLink } from "@/components/NavLink";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Tableau de bord", url: "/", icon: LayoutDashboard },
  { title: "Membres", url: "/members", icon: Users },
  { title: "Abonnements", url: "/subscriptions", icon: CreditCard },
  { title: "Planning", url: "/classes", icon: CalendarDays },
  { title: "Présence", url: "/attendance", icon: CalendarCheck },
  { title: "Paiements", url: "/payments", icon: Receipt },
  { title: "Coachs", url: "/trainers", icon: Dumbbell },
  { title: "Notifications", url: "/notifications", icon: Bell },
  { title: "Mon Profil", url: "/profile", icon: UserCircle },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { data: notifications = [] } = useNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;
  const { signOut, user } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="flex-shrink-0">
            <img 
              src={logo} 
              alt="GymPulse Logo" 
              className="w-10 h-10 rounded-xl object-cover border-[1.5px] border-primary/40 shadow-sm"
            />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display text-lg font-bold text-foreground tracking-tight">GymPulse</h1>
            <span className="text-[10px] uppercase font-semibold text-primary/80 tracking-wider">Pro Insights</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200 hover:scale-[1.02]"
                      activeClassName="bg-primary/10 text-primary font-medium border border-primary/20 glow-primary"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="flex-1">{item.title}</span>}
                      {!collapsed && item.title === "Notifications" && unreadCount > 0 && (
                        <span className="h-5 min-w-5 px-1 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-medium animate-pulse">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2">
        <div className="flex items-center justify-between px-1">
          {!collapsed && user && (
            <div className="text-xs text-muted-foreground truncate max-w-[130px]">
              {user.email}
            </div>
          )}
          <ThemeToggle className="h-7 w-7 text-muted-foreground hover:text-foreground" />
        </div>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          className="w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Déconnexion</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
